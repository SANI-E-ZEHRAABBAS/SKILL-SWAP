const express = require("express");
const mongoose = require("mongoose");
const User = require("../models/User");
const Skill = require("../models/Skill");
const ExchangeRequest = require("../models/ExchangeRequest");
const Review = require("../models/Review");
const auth = require("../middleware/auth");
const admin = require("../middleware/admin");

const router = express.Router();
router.use(auth, admin); // every route below is admin-only

// Platform statistics
router.get("/stats", async (req, res) => {
  const [users, skills, requests, completed, pending, reviews] = await Promise.all([
    User.countDocuments(),
    Skill.countDocuments(),
    ExchangeRequest.countDocuments(),
    ExchangeRequest.countDocuments({ status: "completed" }),
    ExchangeRequest.countDocuments({ status: "pending" }),
    Review.countDocuments(),
  ]);
  res.json({ users, skills, requests, completed, pending, reviews });
});

// All users
router.get("/users", async (req, res) => {
  const users = await User.find().select("-password").sort({ createdAt: -1 });
  res.json(users);
});

// Suspend / activate a user
router.put("/users/:id/suspend", async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ message: "Invalid id" });
  }
  if (req.params.id === req.userId) {
    return res.status(400).json({ message: "You cannot suspend yourself" });
  }
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: "User not found" });
  user.suspended = !user.suspended;
  await user.save();
  res.json({ id: user._id, suspended: user.suspended });
});

// Delete a user and their skills
router.delete("/users/:id", async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ message: "Invalid id" });
  }
  if (req.params.id === req.userId) {
    return res.status(400).json({ message: "You cannot delete yourself" });
  }
  await Skill.deleteMany({ owner: req.params.id });
  await User.findByIdAndDelete(req.params.id);
  res.json({ message: "User deleted" });
});

// All skills
router.get("/skills", async (req, res) => {
  const skills = await Skill.find()
    .populate("owner", "name email")
    .sort({ createdAt: -1 });
  res.json(skills);
});

// Delete any skill
router.delete("/skills/:id", async (req, res) => {
  await Skill.findByIdAndDelete(req.params.id);
  res.json({ message: "Skill deleted" });
});

module.exports = router;