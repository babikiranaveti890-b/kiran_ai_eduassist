const router = require("express").Router();
const Attempt = require("../models/Attempt");
const { buildProgress } = require("../services/progressService");

router.get("/:studentId/progress", async (req, res, next) => {
  try {
    const progress = await buildProgress(req.params.studentId);
    delete progress.attempts;
    res.json(progress);
  } catch (e) { next(e); }
});

router.get("/:studentId/history", async (req, res, next) => {
  try {
    const history = await Attempt.find({ studentId: req.params.studentId })
      .sort({ createdAt: -1 }).limit(100);
    res.json(history);
  } catch (e) { next(e); }
});

module.exports = router;
