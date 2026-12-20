import slugify from "slugify";
import mongoose from "mongoose";

const propertySchema = new mongoose.Schema({
    propertyName: {
        type: String,
        required: [true, "Please provide a property name"],
        trim: true,
        maxlength: [100, "Property name should not be more than 100 characters"]
    },
    description: {
        type: String,
        required: [true, "Please provide a property description"]
    },
    extraInfo: {
        type: String,
        default: "Check in on time. Good services."
    },
    propertyType: {
        type: String,
        enum: ["House", "Resort", "Villa", "Apartment", "Guest House", "Flat", "Hotel"],
        default: "House"
    },
    roomType: {
        type: String,
        enum: ["Entire Home", "Entire home", "Room", "Anytype", "Single Room", "Double Room", "Triple Room", "Quad Room"],
        default: "Entire Home"
    },
    maximumGuest: {
        type: Number,
        required: [true, "Please provide the maximum number of guests allowed"],
        min: [1, "Maximum guests must be at least 1"]
    },
    amenities:[
        {
            name: {
                type: String,
                required: [true, "Please provide the amenity name"],
                enum: [
                    "Wifi",
                    "Wi-Fi",
                    "Kitchen",
                    "Free Parking",
                    "Parking",
                    "Ac",
                    "AC",
                    "Air Conditioning",
                    "Tv",
                    "TV",
                    "Pool",
                    "Swimming Pool",
                    "Washing Machine",
                    "Gym",
                    "Restaurant",
                    "Bar",
                    "Spa",
                    "Pet-Friendly"
                ]
            },
            icon: {
                type: String,
                default: "check_circle"
            }
        }
    ],
    images: {
        type:[
            {
                public_id: {
                    type: String,
                    required: true
                },
                url: {
                    type: String,
                    required: true
                }
            }
        ],
        validate:{
            validator: function(value){
                return Array.isArray(value) && value.length >= 6;
            },
            message: "Please provide at least 6 images for the property"
        }
    },
    price:{
        type:Number,
        required:[true,"please enter the price per night value"],
        min: [1, "Price per night must be positive"],
        default:500
    },
    address:{
        area:String,
        city:String,
        state:String,
        pincode:Number
    },
    coordinates: {
        lat: Number,
        lng: Number
    },

    currentBookings:[
        {
            bookingId:{
                type: mongoose.Schema.Types.ObjectId,
                ref: "Booking"
            },
            fromDate:{
                type: Date
            },
            toDate:{
                type: Date
            },
            userId:{
                type: mongoose.Schema.Types.ObjectId,
                ref: "User"
            }      
        }
    ],

    userId:{
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    },

    slug: String,
    chekInTime: {type:String,default:"11:00"},
    chekOutTime: {type:String,default:"13:00"}
}, { timestamps: true });                           
        
propertySchema.pre("save",function(){
    if (this.propertyName) {
        this.slug = slugify(this.propertyName, { lower: true });
    }
    if (this.address?.city) {
        this.address.city = this.address.city.toLowerCase().replaceAll(" ", "");
    }
    if (this.address?.state) {
        this.address.state = this.address.state.toLowerCase().replaceAll(" ", "");
    }
});

const Property= mongoose.models.Property || mongoose.model("Property",propertySchema);

export{Property};