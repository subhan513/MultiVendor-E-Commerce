const mongoose = require('mongoose');
const productSchema  = new mongoose.Schema({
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

  /* ------------------------------------------------------------------
   * Refurbished-device disclosure.
   *
   * These exist because a star rating alone does not tell a buyer what
   * they are actually getting: Ghose (2009) found adverse selection
   * persists in used-electronics markets even where seller feedback is
   * present, and recommends structured product diagnostics to close the
   * information gap. `condition` is the grade the seller commits to,
   * the rest are the diagnostics behind it.
   *
   * Not `required`, so products created before this field existed still
   * save; the seller form and the create controller enforce it for new
   * listings.
   * ---------------------------------------------------------------- */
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
  conditionNotes : {
    type : String,
    maxLength : [600, "Condition notes cannot exceed 600 characters"],
  },
  warrantyMonths : {
    type : Number,
    min : [0, "Warranty cannot be negative"],
    max : [60, "Warranty cannot exceed 60 months"],
    default : 0,
  },
  batteryHealth : {
    type : Number,
    min : [0, "Battery health cannot be below 0%"],
    max : [100, "Battery health cannot exceed 100%"],
  },
  serialNumber : {
    type : String,
    trim : true,
  },
  includedAccessories : {
    type : String,
    trim : true,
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
  reviews: [
    {
     user : {
      type : Object
     },
     rating : {
      type  :Number
     },
     message : {
      type  :String
     },
     productId : {
      type : String
     },
     createdAt : {
      type : Date,
      default : Date.now
     }
    }
  ],
  ratings : {
    type : Number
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


module.exports = mongoose.model("Product",productSchema);
