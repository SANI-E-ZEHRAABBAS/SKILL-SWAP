const express = require("express");
const Notification = require("../models/Notification");
const auth = require("../middleware/auth");

const router = express.Router();

// My notifications (latest 30) + unread count
router.get("/", auth, async (req, res) => {
  const items = await Notification.find({ user: req.userId })
    .sort({ createdAt: -1 })
    .limit(30);
  const unread = await Notification.countDocuments({ user: req.userId, read: false });
  res.json({ items, unread });
});

// Mark all as read
router.put("/read", auth, async (req, res) => {
  await Notification.updateMany({ user: req.userId, read: false }, { read: true });
  res.json({ message: "ok" });
});

module.exports = router;