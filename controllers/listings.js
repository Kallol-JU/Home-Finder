const Listing = require("../models/listing.js");
const mapKey = process.env.MAP_TOKEN;

module.exports.index = async (req, res) => {
    const { q, filter, sort } = req.query;
    const conditions = [];

    if (q && q.trim() !== "") {
        const cleanQ = q.trim();
        conditions.push({
            $or: [
                { title: { $regex: cleanQ, $options: "i" } },
                { country: { $regex: cleanQ, $options: "i" } },
                { location: { $regex: cleanQ, $options: "i" } },
                { description: { $regex: cleanQ, $options: "i" } },
            ],
        });
    }

    if (filter && filter !== "all") {
        switch (filter) {
            case "trending":
                break;
            case "rooms":
                conditions.push({
                    $or: [
                        { category: "rooms" },
                        { title: { $regex: /room|bedroom|suite|apartment|loft|studio/i } },
                        { description: { $regex: /room|bedroom|suite|apartment|loft/i } },
                    ],
                });
                break;
            case "iconic-cities":
                conditions.push({
                    $or: [
                        { category: "iconic-cities" },
                        { location: { $regex: /paris|london|new york|tokyo|rome|barcelona|amsterdam|prague|vienna|kyoto|seoul|lisbon|dubai|miami|boston|mumbai|delhi/i } },
                        { country: { $regex: /france|england|united kingdom|usa|united states|japan|italy|spain|netherlands|austria|portugal/i } },
                    ],
                });
                break;
            case "mountains":
                conditions.push({
                    $or: [
                        { category: "mountains" },
                        { title: { $regex: /mountain|alpine|peak|summit|hill|chalet|himalaya|banff|aspen/i } },
                        { description: { $regex: /mountain|alpine|peak|summit|hill|valley/i } },
                    ],
                });
                break;
            case "castles":
                conditions.push({
                    $or: [
                        { category: "castles" },
                        { title: { $regex: /castle|palace|fortress|chateau|manor|haveli|heritage/i } },
                        { description: { $regex: /castle|palace|fortress|chateau|manor|royal/i } },
                    ],
                });
                break;
            case "amazing-pools":
                conditions.push({
                    $or: [
                        { category: "amazing-pools" },
                        { title: { $regex: /pool|villa|oasis|infinity/i } },
                        { description: { $regex: /pool|swimming|infinity pool|jacuzzi|plunge/i } },
                    ],
                });
                break;
            case "beachfront":
                conditions.push({
                    $or: [
                        { category: "beachfront" },
                        { title: { $regex: /beach|ocean|sea|island|coastal|cove|lagoon/i } },
                        { description: { $regex: /beach|ocean|sea|shore|sand|coast/i } },
                    ],
                });
                break;
            case "camping":
                conditions.push({
                    $or: [
                        { category: "camping" },
                        { title: { $regex: /camp|tent|cabin|lodge|treehouse|glamping/i } },
                        { description: { $regex: /camp|tent|cabin|lodge|forest|wilderness/i } },
                    ],
                });
                break;
            case "farms":
                conditions.push({
                    $or: [
                        { category: "farms" },
                        { title: { $regex: /farm|ranch|barn|vineyard|estate|cottage/i } },
                        { description: { $regex: /farm|ranch|barn|countryside|rural|vineyard|orchard/i } },
                    ],
                });
                break;
            case "arctic":
                conditions.push({
                    $or: [
                        { category: "arctic" },
                        { title: { $regex: /arctic|ice|snow|northern|aurora|ski|fjord|glacier/i } },
                        { description: { $regex: /arctic|ice|snow|northern|aurora|winter|ski/i } },
                    ],
                });
                break;
            case "bed-and-breakfast":
                conditions.push({
                    $or: [
                        { category: "bed-and-breakfast" },
                        { title: { $regex: /bed and breakfast|b&b|breakfast|inn|homestay|brownstone/i } },
                        { description: { $regex: /bed and breakfast|b&b|breakfast|inn|homestay/i } },
                    ],
                });
                break;
            case "domes":
                conditions.push({
                    $or: [
                        { category: "domes" },
                        { title: { $regex: /dome|geodesic|spherical|bubble|igloo/i } },
                        { description: { $regex: /dome|geodesic|spherical|bubble|glamping|stargazing/i } },
                    ],
                });
                break;
        }
    }

    const queryObj = conditions.length > 0 ? { $and: conditions } : {};

    let sortOption = {};
    if (sort === "price-asc") sortOption = { price: 1 };
    else if (sort === "price-desc") sortOption = { price: -1 };
    else if (sort === "rating") sortOption = { rating: -1 };

    let allListings = await Listing.find(queryObj).populate("reviews").sort(sortOption);

    if (filter === "trending" && !sort) {
        allListings = allListings.sort((a, b) => (b.reviews.length - a.reviews.length) || (b.rating - a.rating));
    }

    res.render("listings/index.ejs", {
        allListings,
        activeFilter: filter || "",
        searchQuery: q || "",
        activeSort: sort || "",
    });
};

module.exports.privacy = (req, res) => {
    res.render("./listings/privacy.ejs");
};

module.exports.terms = (req, res) => {
    res.render("./listings/terms.ejs");
};

module.exports.newRoute = (req, res) => {
    res.render("./listings/new.ejs");
};

module.exports.showListings = async (req, res) => {
    let { id } = req.params;
    const listing = await Listing.findById(id)
        .populate({ path: "reviews", populate: { path: "author" } })
        .populate("owner");
    if (!listing) {
        req.flash("error", "The listing you requested could not be found.");
        return res.redirect("/listings");
    }
    res.render("./listings/show.ejs", { listing });
};

module.exports.createListings = async (req, res) => {
    let geometry = { type: "Point", coordinates: [77.209, 28.6139] };
    try {
        if (mapKey) {
            const maptilerClient = await import("@maptiler/client");
            maptilerClient.config.apiKey = mapKey;
            const response = await maptilerClient.geocoding.forward(req.body.listing.location, { limit: 1 });
            if (response && response.features && response.features.length > 0) {
                geometry = response.features[0].geometry;
            }
        }
    } catch (err) {
        console.error("Geocoding fallback used:", err.message);
    }

    const newListing = new Listing(req.body.listing);
    newListing.owner = req.user._id;
    if (req.file) {
        newListing.image = { url: req.file.path, filename: req.file.filename };
    }
    newListing.geometry = geometry;
    await newListing.save();
    req.flash("success", "New listing published successfully!");
    res.redirect(`/listings/${newListing._id}`);
};

module.exports.editListings = async (req, res) => {
    let { id } = req.params;
    const listing = await Listing.findById(id);
    if (!listing) {
        req.flash("error", "The listing you requested could not be found.");
        return res.redirect("/listings");
    }

    let originImg = listing.image && listing.image.url ? listing.image.url : "";
    if (originImg.includes("/upload")) {
        originImg = originImg.replace("/upload", "/upload/h_300,w_400,c_fill");
    }
    res.render("./listings/edit.ejs", { listing, originImg });
};

module.exports.updateListings = async (req, res) => {
    let { id } = req.params;
    let listing = await Listing.findByIdAndUpdate(id, { ...req.body.listing }, { new: true });

    if (typeof req.file !== "undefined") {
        let url = req.file.path;
        let filename = req.file.filename;
        listing.image = { url, filename };
        await listing.save();
    }

    req.flash("success", "Listing updated successfully!");
    res.redirect(`/listings/${id}`);
};

module.exports.deleteListings = async (req, res) => {
    let { id } = req.params;
    await Listing.findByIdAndDelete(id);
    req.flash("success", "Listing deleted successfully.");
    res.redirect("/listings");
};