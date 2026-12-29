const mongoose = require('mongoose');



const eventSchema  = new mongoose.Schema({
  name : {
    type : String,
    required :[true,"Please Enter Product Name"],
  },
  description : {
    type : String,
    require : [true,"Please Enter Product Description"]
  },
  category : {
    type : String,
    require : [true,"Please Enter Product Category"]
  },
  startDate : {
    type : Date,
    require : [true,"Please Enter Product Start Date"]
  },
  endDate : {
    type : Date,
    require : [true,"Please Enter Product End Date"]
  },
  tags : {
    type : String,
    require : [true,"Please Enter Product Tags"]
  },
  originalPrice : {
    type : Number,
  },
  discountPrice : {
    type : Number,
  },
  stock : {
    type : Number,
    required : [true,"Please Enter Product Stock"],
    maxLength : [5,"Stock cannot exceed 5 characters"]
  },
  images: [
    {
      public_id: {
        type: String,
        required: true,
      },
      url: {
        type: String,
        required: true,
      },
    },
  ],
  shopId : {
    type : String,
    required : [true,"Please Enter Product Shop Id"]
  },

  /* An event is a timed offer on a real device, so it carries the same
   * condition disclosure a product listing does. Without these the grade the
   * seller picks in the form is silently dropped by Mongoose. */
  /* Sellers on this marketplace carry mixed inventory: a refurbisher's
   * graded handset sits beside another shop's brand-new stock. Grading is
   * what a *pre-owned* listing needs, so it is required for `refurbished`
   * and meaningless for `new`. Defaults to `new`, which is what listings
   * created before grading existed actually were. */
  listingType : {
    type : String,
    enum : {
      values : ["refurbished", "new"],
      message : "{VALUE} is not a valid listing type",
    },
    default : "new",
  },
  condition : {
    type : String,
    enum : {
      values : ["like-new", "excellent", "good", "fair", "for-parts"],
      message : "{VALUE} is not a recognised condition grade",
    },
  },
  warrantyMonths : {
    type : Number,
    min : [0, "Warranty cannot be negative"],
    max : [60, "Warranty cannot exceed 60 months"],
    default : 0,
  },
  // Which functional tests the seller confirms they ran. A grade covers how a
  // device looks; these cover whether it works, which is what a photograph
  // cannot show. Values come from the published list in
  // Frontend/src/static/refurbished.js, so an unticked test shows on the
  // listing as untested rather than merely going unmentioned.
  functionalChecks : {
    type : [String],
    default : [],
  },

  shop : {
    type : Object,
    required : [true,"Please Enter Product Shop Details"]
  },
  sold_out : {
    type :Number,
    default : 0,
  },
  createdAt : {
    type : Date,
    default : Date.now,
  }
})


module.exports = mongoose.model("Event",eventSchema);
