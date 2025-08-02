const express=require("express");
const router=express.Router();
const wrapAsync=require("../utils/wrapAsync.js");
const {isLoggedin, isOwner, validateListing}=require("../middleware.js");

const listingController= require("../controllers/listings.js");

const multer=require("multer");
const {storage}=require("../cloudConfig.js");
const upload=multer({storage})

router.route("/")
.get(wrapAsync(async (req, res) => {
  const Listing = require("../models/listing.js");
  const { q, sort } = req.query;
  let allListings;
  let sortOption = {};
  if (sort === "priceLowHigh") sortOption.price = 1;
  else if (sort === "priceHighLow") sortOption.price = -1;
  else if (sort === "ratingLowHigh") sortOption.avgRating = 1;
  else if (sort === "ratingHighLow") sortOption.avgRating = -1;

  let query = {};
  if (q && q.trim() !== "") {
    const regex = new RegExp(q, "i");
    query = {
      $or: [
        { title: regex },
        { location: regex },
        { country: regex }
      ]
    };
  }
  allListings = await Listing.find(query).sort(sortOption);
  res.render("listings/index.ejs", { allListings, q, sort });
}))
.post(isLoggedin, upload.single('listing[image]'), validateListing, wrapAsync(listingController.createListing));

//New Route
router.get("/new",isLoggedin,listingController.renderNewForm);

router.route("/:id")
.get(wrapAsync(listingController.showListing))
.put(isLoggedin, isOwner, upload.single('listing[image]'), validateListing, wrapAsync(listingController.updateListing))
.delete(isLoggedin, isOwner, wrapAsync(listingController.destroyListing));

//Edit Route
router.get("/:id/edit",isLoggedin, isOwner, wrapAsync(listingController.renderEditForm));

module.exports=router;