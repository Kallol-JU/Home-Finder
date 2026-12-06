const mongoose = require("mongoose");
const initData = require("./data.js");
const Listing = require("../models/listing.js");
const User = require("../models/user.js");

require("dotenv").config();
const MONGO_URL = process.env.MONGO_URL;

async function main() {
    await mongoose.connect(MONGO_URL);
    console.log("Database connection successful!");
}

const initDB = async () => {
    await main();

    let maptilerClient = null;
    if (process.env.MAP_TOKEN) {
        try {
            maptilerClient = await import("@maptiler/client");
            maptilerClient.config.apiKey = process.env.MAP_TOKEN;
        } catch (err) {
            console.warn("MapTiler client unavailable, using built-in coordinates.");
        }
    }

    // Find an existing user or fallback to default ID
    const existingUser = await User.findOne({});
    const defaultOwnerId = existingUser ? existingUser._id : "68f69f5aad58416359de7fec";

    await Listing.deleteMany({});

    const listingsWithGeometry = [];
    for (let obj of initData.data) {
        const { coordinates: fallbackCoords, ...rest } = obj;
        let geometry = {
            type: "Point",
            coordinates: fallbackCoords || [77.209, 28.6139],
        };

        if (maptilerClient && !fallbackCoords) {
            try {
                const response = await maptilerClient.geocoding.forward(obj.location, { limit: 1 });
                if (response && response.features && response.features.length > 0) {
                    geometry = response.features[0].geometry;
                }
            } catch (error) {
                console.error(`Geocoding fallback for ${obj.location}:`, error.message);
            }
        }

        listingsWithGeometry.push({
            ...rest,
            owner: defaultOwnerId,
            geometry,
        });
    }

    await Listing.insertMany(listingsWithGeometry);
    console.log(`Seeded ${listingsWithGeometry.length} listings successfully!`);
    await mongoose.connection.close();
};

initDB().catch((err) => {
    console.error("Initialization error:", err);
    process.exit(1);
});
