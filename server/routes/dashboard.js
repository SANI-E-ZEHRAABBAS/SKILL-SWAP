const express = require("express");
const User = require("../models/User");
const Skill = require("../models/Skill");
const ExchangeRequest = require("../models/ExchangeRequest");
const Notification = require("../models/Notification");
const auth = require("../middleware/auth");

const router = express.Router();

router.get("/", auth, async (req, res) => {
  try {
    const me = req.userId;
    const mine = { $or: [{ sender: me }, { receiver: me }] };

    const [user, teach, learn, pendingForMe, active, completed, unread, recent] =
      await Promise.all([
        User.findById(me).select("name rating university department"),
        Skill.countDocuments({ owner: me, type: "teach" }),
        Skill.countDocuments({ owner: me, type: "learn" }),
        ExchangeRequest.countDocuments({ receiver: me, status: "pending" }),
        ExchangeRequest.countDocuments({ ...mine, status: { $in: ["accepted", "in_progress"] } }),
        ExchangeRequest.countDocuments({ ...mine, status: "completed" }),
        Notification.countDocuments({ user: me, read: false }),
        ExchangeRequest.find(mine)
          .populate("sender", "name")
          .populate("receiver", "name")
          .sort({ updatedAt: -1 })
          .limit(5),
      ]);

    res.json({ user, teach, learn, pendingForMe, active, completed, unread, recent });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;