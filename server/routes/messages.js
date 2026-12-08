const express = require("express");
const Message = require("../models/Message");
const ExchangeRequest = require("../models/ExchangeRequest");
const auth = require("../middleware/auth");

const router = express.Router();

// Chat is allowed only for the two students of an accepted request
const checkAccess = async (requestId, userId) => {
  const r = await ExchangeRequest.findById(requestId);
  if (!r) return null;
  const isMember = r.sender.toString() === userId || r.receiver.toString() === userId;
  const open = ["accepted", "in_progress", "completed"].includes(r.status);
  return isMember && open ? r : null;
};

// Get all messages of a request (also marks the other person's messages as read)
router.get("/:requestId", auth, async (req, res) => {
  try {
    const r = await checkAccess(req.params.requestId, req.userId);
    if (!r) return res.status(403).json({ message: "Chat is not available" });

    await Message.updateMany(
      { request: r._id, sender: { $ne: req.userId }, read: false },
      { read: true }
    );
    const messages = await Message.find({ request: r._id })
      .populate("sender", "name")
      .sort({ createdAt: 1 });
    res.json(messages);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Send a message
router.post("/:requestId", auth, async (req, res) => {
  try {
    const r = await checkAccess(req.params.requestId, req.userId);
    if (!r) return res.status(403).json({ message: "Chat is not available" });
    if (!req.body.text || !req.body.text.trim()) {
      return res.status(400).json({ message: "Message is empty" });
    }
    const msg = await Message.create({
      request: r._id,
      sender: req.userId,
      text: req.body.text.trim(),
    });
    res.status(201).json(msg);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Unread message counts for all my chats
router.get("/unread/summary", auth, async (req, res) => {
  try {
    const requests = await ExchangeRequest.find({
      $or: [{ sender: req.userId }, { receiver: req.userId }],
      status: { $in: ["accepted", "in_progress", "completed"] },
    }).select("_id");

    const ids = requests.map((r) => r._id);
    const unread = await Message.find({
      request: { $in: ids },
      sender: { $ne: req.userId },
      read: false,
    }).select("request");

    const perRequest = {};
    unread.forEach((m) => {
      const key = m.request.toString();
      perRequest[key] = (perRequest[key] || 0) + 1;
    });

    res.json({ perRequest, total: unread.length });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;