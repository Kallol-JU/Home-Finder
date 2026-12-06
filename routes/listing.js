const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const { isLoggedIn, isOwner, validateListing } = require("../middleware.js");
const listingControllers = require("../controllers/listings.js");
const multer = require("multer");
const { storage } = require("../cloudConfig.js");
const upload = multer({ storage });

router
    .route("/")
    .get(wrapAsync(listingControllers.index))
    .post(
        isLoggedIn,
        upload.single("listing[image]"),
        validateListing,
        wrapAsync(listingControllers.createListings)
    );

router.get("/new", isLoggedIn, listingControllers.newRoute);
router.get("/privacy", listingControllers.privacy);
router.get("/terms", listingControllers.terms);

router
    .route("/:id")
    .get(wrapAsync(listingControllers.showListings))
    .put(
        isLoggedIn,
        isOwner,
        upload.single("listing[image]"),
        validateListing,
        wrapAsync(listingControllers.updateListings)
    )
    .delete(isLoggedIn, isOwner, wrapAsync(listingControllers.deleteListings));

router.get("/:id/edit", isLoggedIn, isOwner, wrapAsync(listingControllers.editListings));

module.exports = router;