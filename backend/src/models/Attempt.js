const mongoose = require("mongoose");

const answerSchema = new mongoose.Schema({
  questionId: mongoose.Schema.Types.ObjectId,
  selectedOption: String,
  correct: Boolean
}, { _id: false });

const attemptSchema = new mongoose.Schema({
  studentId: { type: String, required: true, index: true },
  quizId: { type: mongoose.Schema.Types.ObjectId, ref: "Quiz", required: true },
  topic: { type: String, required: true },
  score: { type: Number, required: true },
  total: { type: Number, required: true },
  accuracy: { type: Number, required: true },
  difficulty: { type: String, required: true },
  answers: [answerSchema],
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Attempt", attemptSchema);
