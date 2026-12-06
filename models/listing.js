const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const Review = require("./review.js");

const listingSchema = new Schema({
    title: {
        type: String,
        required: true,
    },
    description: {
        type: String,
        required: true,
    },
    image: {
        url: {
            type: String,
            default: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=80",
        },
        filename: {
            type: String,
            default: "listingimage",
        },
    },
    price: {
        type: Number,
        required: true,
    },
    location: {
        type: String,
        required: true,
    },
    country: {
        type: String,
        required: true,
    },
    category: {
        type: String,
        enum: [
            "trending",
            "rooms",
            "iconic-cities",
            "mountains",
            "castles",
            "amazing-pools",
            "camping",
            "farms",
            "arctic",
            "bed-and-breakfast",
            "domes",
            "beachfront",
        ],
        default: "trending",
    },
    guests: {
        type: Number,
        default: 2,
        min: 1,
    },
    bedrooms: {
        type: Number,
        default: 1,
        min: 1,
    },
    baths: {
        type: Number,
        default: 1,
        min: 1,
    },
    rating: {
        type: Number,
        default: 4.85,
        min: 1,
        max: 5,
    },
    amenities: {
        type: [String],
        default: ["Fast Wi-Fi", "Air Conditioning", "Dedicated Workspace", "Self Check-in"],
    },
    reviews: [
        {
            type: Schema.Types.ObjectId,
            ref: "Review",
        },
    ],
    owner: {
        type: Schema.Types.ObjectId,
        ref: "User",
    },
    geometry: {
        type: {
            type: String,
            enum: ["Point"],
            required: true,
        },
        coordinates: {
            type: [Number],
            required: true,
        },
    },
});

listingSchema.post("findOneAndDelete", async (listing) => {
    if (listing) {
        await Review.deleteMany({ _id: { $in: listing.reviews } });
    }
});

const Listing = mongoose.model("Listing", listingSchema);
module.exports = Listing;