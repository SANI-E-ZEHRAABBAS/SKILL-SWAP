const express = require("express");
const mongoose = require("mongoose");
const Review = require("../models/Review");
const ExchangeRequest = require("../models/ExchangeRequest");
const Notification = require("../models/Notification");
const User = require("../models/User");
const auth = require("../middleware/auth");

const router = express.Router();

// Recalculate a user's average rating
const updateRating = async (userId) => {
  const reviews = await Review.find({ reviewee: userId });
  const avg = reviews.length
    ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
    : 0;
  await User.findByIdAndUpdate(userId, { rating: Math.round(avg * 10) / 10 });
};

// Leave a review for a completed exchange
router.post("/", auth, async (req, res) => {
  try {
    const { exchange, rating, comment } = req.body;
    if (!mongoose.Types.ObjectId.isValid(exchange)) {
      return res.status(400).json({ message: "Invalid exchange id" });
    }
    const r = await ExchangeRequest.findById(exchange);
    if (!r) return res.status(404).json({ message: "Exchange not found" });
    if (r.status !== "completed") {
      return res.status(400).json({ message: "You can review only completed exchanges" });
    }

    const isSender = r.sender.toString() === req.userId;
    const isReceiver = r.receiver.toString() === req.userId;
    if (!isSender && !isReceiver) {
      return res.status(403).json({ message: "Not allowed" });
    }

    const num = Number(rating);
    if (!num || num < 1 || num > 5) {
      return res.status(400).json({ message: "Rating must be between 1 and 5" });
    }

    const reviewee = isSender ? r.receiver : r.sender;
    const review = await Review.create({
      exchange: r._id,
      reviewer: req.userId,
      reviewee,
      rating: num,
      comment: comment || "",
    });

    await updateRating(reviewee);
    const me = await User.findById(req.userId).select("name");
    await Notification.create({
      user: reviewee,
      type: "review",
      content: `${me?.name || "Someone"} left you a ${num}-star review ⭐`,
      link: "/profile",
    });

    res.status(201).json(review);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ message: "You already reviewed this exchange" });
    }
    res.status(400).json({ message: err.message });
  }
});

// Which of my completed exchanges did I already review?
router.get("/mine", auth, async (req, res) => {
  const reviews = await Review.find({ reviewer: req.userId }).select("exchange");
  res.json(reviews.map((r) => r.exchange.toString()));
});

// Reviews received by a user (for profile page)
router.get("/user/:id", auth, async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ message: "Invalid user id" });
  }
  const reviews = await Review.find({ reviewee: req.params.id })
    .populate("reviewer", "name")
    .sort({ createdAt: -1 });
  res.json(reviews);
});

module.exports = router;