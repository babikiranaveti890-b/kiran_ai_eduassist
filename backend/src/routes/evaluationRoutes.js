const router = require("express").Router();
const Attempt = require("../models/Attempt");

router.get("/summary", async (_req, res, next) => {
  try {
    const attempts = await Attempt.find();
    const total = attempts.reduce((s, a) => s + a.total, 0);
    const correct = attempts.reduce((s, a) => s + a.score, 0);
    res.json({
      totalAttempts: attempts.length,
      totalQuestionsAnswered: total,
      correctAnswers: correct,
      overallAccuracy: total ? Math.round(correct / total * 100) : 0
    });
  } catch (e) { next(e); }
});

module.exports = router;
