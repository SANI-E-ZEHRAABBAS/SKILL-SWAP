const express = require("express");
const mongoose = require("mongoose");
const User = require("../models/User");
const Skill = require("../models/Skill");
const ExchangeRequest = require("../models/ExchangeRequest");
const auth = require("../middleware/auth");

const router = express.Router();

// Update my profile
router.put("/me", auth, async (req, res) => {
  try {
    const { name, bio, university, department, avatar } = req.body;
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ message: "User not found" });

    if (name) user.name = name;
    if (bio !== undefined) user.bio = bio;
    if (university !== undefined) user.university = university;
    if (department !== undefined) user.department = department;
    if (avatar !== undefined) user.avatar = avatar;

    await user.save();
    const safe = user.toObject();
    delete safe.password;
    res.json(safe);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Public profile of any student
router.get("/:id", auth, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid user id" });
    }
    const user = await User.findById(req.params.id).select("-password -email");
    if (!user) return res.status(404).json({ message: "User not found" });

    const skills = await Skill.find({ owner: user._id }).sort({ createdAt: -1 });
    const completed = await ExchangeRequest.countDocuments({
      status: "completed",
      $or: [{ sender: user._id }, { receiver: user._id }],
    });

    res.json({ user, skills, completedExchanges: completed });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;