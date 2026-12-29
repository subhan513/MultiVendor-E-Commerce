const mongoose = require('mongoose');
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const userSchema = new mongoose.Schema({
  name : {
    type : String,
    required : [true, "Please enter your name"]
  },
  email : {
    type : String,
    required :[true, "Please enter your email"],
    // Enforced at the database level so two concurrent signups cannot both
    // pass the controller's findOne() check and create duplicate accounts.
    unique: true,
    trim: true
    // Deliberately NOT `lowercase: true`: Mongoose applies that to queries as
    // well as saves, so on the existing database any account stored with a
    // mixed-case address would stop matching at login.
  },
  password : {
    type : String,
    required : [true,"Please enter your password"],
    minLength : [4,"Password should be greater than 4 characters"],
    select : false
  },
  phoneNumber : {
    type : String,
  },
  addresses  : [
    {
      country : {
        type : String,

      },
      city : {
        type : String,
      },
      address1  : {
        type : String,
      },
      address2 : {
        type : String,
      },
      zipCode : {
        type : Number
      },
      addressType : {
        type : String,
      },
    }
  ],
  role : {
    type : String,
    default : "user"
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
    createdAt : {
      type : Date,
      default : Date.now,
    },
    resetPasswordToken : String,
    resetPasswordTime : Date,
});


userSchema.pre("save", async function(){
  if(this.isModified("password")){
    this.password = await bcrypt.hash(this.password, 10);
  }
});
userSchema.methods.getJwTToken = function () {
  return jwt.sign({ id: this._id}, process.env.JWT_SECRET_KEY,{
    expiresIn: process.env.JWT_EXPIRES,
  });
};
// compare password
userSchema.methods.comparePassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword,this.password);
}


module.exports = mongoose.model("User",userSchema);