const router = require("express").Router();
const Quiz = require("../models/Quiz");
const Attempt = require("../models/Attempt");
const { generateQuestions } = require("../services/questionService");
const { buildProgress, nextDifficulty } = require("../services/progressService");

router.post("/generate", async (req, res, next) => {
  try {
    const { topic, count = 5, difficulty = "easy" } = req.body;
    if (!topic || typeof topic !== "string") return res.status(400).json({ message: "topic is required" });
    if (!["easy", "medium", "hard"].includes(difficulty)) return res.status(400).json({ message: "Invalid difficulty" });
    const safeCount = Math.max(1, Math.min(Number(count) || 5, 10));
    const questions = await generateQuestions(topic, safeCount, difficulty);
    const quiz = await Quiz.create({ title: `${topic} Quiz`, difficulty, questions });
    res.status(201).json({
      quizId: quiz._id,
      title: quiz.title,
      difficulty: quiz.difficulty,
      questions: quiz.questions.map(q => ({
        questionId: q._id, text: q.text, options: q.options, topic: q.topic
      }))
    });
  } catch (e) { next(e); }
});

router.get("/:quizId", async (req, res, next) => {
  try {
    const quiz = await Quiz.findById(req.params.quizId);
    if (!quiz) return res.status(404).json({ message: "Quiz not found" });
    res.json({
      quizId: quiz._id, title: quiz.title, difficulty: quiz.difficulty,
      questions: quiz.questions.map(q => ({ questionId: q._id, text: q.text, options: q.options, topic: q.topic }))
    });
  } catch (e) { next(e); }
});

router.post("/:quizId/submit", async (req, res, next) => {
  try {
    const { studentId, answers = [] } = req.body;
    if (!studentId) return res.status(400).json({ message: "studentId is required" });
    const quiz = await Quiz.findById(req.params.quizId);
    if (!quiz) return res.status(404).json({ message: "Quiz not found" });

    let score = 0;
    const reviewed = quiz.questions.map(q => {
      const submitted = answers.find(a => String(a.questionId) === String(q._id));
      const selected = submitted?.selectedOption || "";
      const correct = selected === q.correctAnswer;
      if (correct) score++;
      return {
        questionId: q._id, selectedOption: selected, correct,
        correctAnswer: q.correctAnswer, explanation: q.explanation
      };
    });
    const total = quiz.questions.length;
    const accuracy = total ? Math.round(score / total * 100) : 0;
    const attempt = await Attempt.create({
      studentId, quizId: quiz._id, topic: quiz.questions[0]?.topic || quiz.title,
      score, total, accuracy, difficulty: quiz.difficulty,
      answers: reviewed.map(a => ({ questionId: a.questionId, selectedOption: a.selectedOption, correct: a.correct }))
    });
    const progress = await buildProgress(studentId);
    res.json({
      attemptId: attempt._id, studentId, score, total, accuracy,
      feedback: accuracy >= 80 ? "Great work!" : accuracy >= 50 ? "Good effort. Keep practising." : "Revise this topic and try again.",
      nextDifficulty: nextDifficulty(accuracy, quiz.difficulty),
      review: reviewed,
      weakTopics: progress.weakTopics
    });
  } catch (e) { next(e); }
});

module.exports = router;
