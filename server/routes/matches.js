const express = require("express");
const Skill = require("../models/Skill");
const auth = require("../middleware/auth");

const router = express.Router();

// Suggest students whose skills match mine
router.get("/", auth, async (req, res) => {
  try {
    const mine = await Skill.find({ owner: req.userId });
    const myTeach = mine.filter((s) => s.type === "teach").map((s) => s.name.toLowerCase());
    const myLearn = mine.filter((s) => s.type === "learn").map((s) => s.name.toLowerCase());

    const others = await Skill.find({ owner: { $ne: req.userId } }).populate(
      "owner",
      "name university department rating"
    );

    const map = {};
    others.forEach((s) => {
      if (!s.owner) return;
      const id = s.owner._id.toString();
      if (!map[id]) map[id] = { user: s.owner, theyTeachMe: [], iTeachThem: [] };
      const n = s.name.toLowerCase();
      if (s.type === "teach" && myLearn.includes(n)) map[id].theyTeachMe.push(s.name);
      if (s.type === "learn" && myTeach.includes(n)) map[id].iTeachThem.push(s.name);
    });

    const list = Object.values(map)
      .filter((m) => m.theyTeachMe.length > 0 || m.iTeachThem.length > 0)
      .map((m) => {
        const perfect = m.theyTeachMe.length > 0 && m.iTeachThem.length > 0;
        return {
          ...m,
          perfect,
          score: m.theyTeachMe.length + m.iTeachThem.length + (perfect ? 10 : 0),
        };
      })
      .sort((a, b) => b.score - a.score);

    res.json(list);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;