const mongoose = require("mongoose");
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const shopSchema = new mongoose.Schema({
  name : {
    type : String,
    required  : [true,"Please Enter Your Shop Name"]
  },
  email : {
    type : String,
    required : [true,"Please Enter Your Email Address"],
    // Enforced at the database level so two concurrent signups cannot both
    // pass the controller's findOne() check and create duplicate accounts.
    unique: true,
    trim: true
    // Deliberately NOT `lowercase: true`: Mongoose applies that to queries as
    // well as saves, so on the existing database any account stored with a
    // mixed-case address would stop matching at login.
  },
  password :{
    type : String,
    required : [true, "Please  Enter Your correct password"],
    minLength : [6,"Password must be greater than the 6 characters"],
    select : false
  },
  description : {
    type : String,
  },
  address :{
    type : String,
    required : true,
  },
  phoneNumber :  {
    type : Number,
    required : true
  },
  role : {
    type : String,
    default : "seller"
  },

  /* ------------------------------------------------------------------
   * Refurbisher verification.
   *
   * On a marketplace for used devices the platform's own contribution to
   * trust is vetting who may sell: a grade only means something if the
   * person giving it has been checked. A shop starts `pending` — it can
   * list, but it does not carry the Verified Refurbisher badge until an
   * admin reviews it, so the badge is never just a signup side effect.
   * ---------------------------------------------------------------- */
  verificationStatus : {
    type : String,
    enum : {
      values : ["pending", "verified", "rejected"],
      message : "{VALUE} is not a valid verification status",
    },
    default : "pending",
  },
  verifiedAt : {
    type : Date,
  },
  verificationNote : {
    type : String,
    trim : true,
    maxLength : [300, "Verification note cannot exceed 300 characters"],
  },
  avatar: {
    // Not required: signup allows skipping the avatar, in which case the
    // controller stores an empty object. required:true rejected those.
    public_id: {
      type: String,
    },
    url: {
      type: String,
    },
  },
  zipCode : {
    type : Number,
    required : true,
  },
  withDrawMethod: {
    type : Object
  },
  availableBalance : {
    type : Number,
    default : 0,
  },
  transections : [
    {
  amount :{
    type : Number,
    required : true,
  },
  status : {
    type : String,
    required : true,
    default : "Processing"
  },
  createdAt : {
    type : Date,
    default : Date.now
  },
  updatedAt : {
    type : Date,
  }
    }
  ],
  createdAt : {
    type : Date,
    default : Date.now
  },
    resetPasswordToken : String,
    resetPasswordTime : Date,
})



shopSchema.pre("save", async function(){
  if(this.isModified("password")){
    this.password = await bcrypt.hash(this.password, 10);
  }
});
shopSchema.methods.getJwTToken = function() {
  return jwt.sign({id : this._id},process.env.JWT_SECRET_KEY,{
    expiresIn : process.env.JWT_EXPIRES
  })  
};

// compare password
shopSchema.methods.comparePassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword,this.password);
}

module.exports = mongoose.model('Shop',shopSchema);