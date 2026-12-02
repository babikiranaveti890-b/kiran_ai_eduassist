const Attempt = require("../models/Attempt");

async function buildProgress(studentId) {
  const attempts = await Attempt.find({ studentId }).sort({ createdAt: 1 });
  const topics = {};
  for (const a of attempts) {
    if (!topics[a.topic]) topics[a.topic] = { attempts: 0, correct: 0, total: 0, accuracy: 0 };
    topics[a.topic].attempts += 1;
    topics[a.topic].correct += a.score;
    topics[a.topic].total += a.total;
  }
  for (const value of Object.values(topics)) {
    value.accuracy = value.total ? Math.round((value.correct / value.total) * 100) : 0;
  }
  const weakTopics = Object.entries(topics)
    .filter(([, value]) => value.accuracy < 60)
    .map(([topic, value]) => ({ topic, accuracy: value.accuracy }));
  const totalCorrect = attempts.reduce((sum, a) => sum + a.score, 0);
  const totalQuestions = attempts.reduce((sum, a) => sum + a.total, 0);
  return {
    studentId,
    totalQuizzes: attempts.length,
    totalQuestions,
    totalCorrect,
    overallAccuracy: totalQuestions ? Math.round(totalCorrect / totalQuestions * 100) : 0,
    topics,
    weakTopics,
    attempts
  };
}

function nextDifficulty(accuracy, current = "easy") {
  if (accuracy > 80) return current === "easy" ? "medium" : "hard";
  if (accuracy < 50) return current === "hard" ? "medium" : "easy";
  return current;
}

module.exports = { buildProgress, nextDifficulty };
