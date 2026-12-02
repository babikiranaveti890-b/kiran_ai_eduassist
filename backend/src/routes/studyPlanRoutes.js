const router = require("express").Router();
const { buildProgress } = require("../services/progressService");

router.post("/", async (req, res, next) => {
  try {
    const { studentId } = req.body;
    if (!studentId) return res.status(400).json({ message: "studentId is required" });
    const progress = await buildProgress(studentId);
    const weak = progress.weakTopics.map(x => x.topic);
    const focusTopics = weak.length ? weak : Object.keys(progress.topics);
    const topics = focusTopics.length ? focusTopics : ["Start with your first learning topic"];
    const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
    const plan = days.map((day, i) => ({
      day,
      topic: topics[i % topics.length],
      tasks: ["Review lesson for 20 minutes", "Complete a short practice quiz", "Review incorrect answers"]
    }));
    res.json({ studentId, basedOn: "quiz history and weak topics", weakTopics: weak, plan });
  } catch (e) { next(e); }
});

module.exports = router;
