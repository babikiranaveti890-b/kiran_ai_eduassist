const OpenAI = require("openai");

const samples = {
  "python basics": [
    { text: "Which keyword defines a function in Python?", options: {A:"func",B:"def",C:"function",D:"define"}, correctAnswer:"B", explanation:"Python uses the def keyword to define a function." },
    { text: "Which data type stores True or False?", options: {A:"int",B:"str",C:"bool",D:"list"}, correctAnswer:"C", explanation:"bool stores Boolean values True and False." },
    { text: "Which symbol starts a comment in Python?", options: {A:"#",B:"//",C:"<!--",D:"@"}, correctAnswer:"A", explanation:"A single-line Python comment starts with #." },
    { text: "What is the output of len('cat')?", options: {A:"2",B:"3",C:"4",D:"cat"}, correctAnswer:"B", explanation:"The string contains three characters." },
    { text: "Which collection is ordered and changeable?", options: {A:"tuple",B:"set",C:"list",D:"frozenset"}, correctAnswer:"C", explanation:"A list is ordered and mutable." }
  ],
  "default": [
    { text: "What is the main purpose of a variable?", options: {A:"Store a value",B:"Delete a file",C:"Start a computer",D:"Draw an image"}, correctAnswer:"A", explanation:"A variable gives a name to a value." },
    { text: "Which is an example of input?", options: {A:"Displaying output",B:"Receiving user data",C:"Closing an app",D:"Formatting a disk"}, correctAnswer:"B", explanation:"Input means data received by a program." },
    { text: "What does a loop do?", options: {A:"Repeats instructions",B:"Only prints text",C:"Deletes variables",D:"Creates a folder"}, correctAnswer:"A", explanation:"A loop repeats a block of instructions." },
    { text: "What is debugging?", options: {A:"Writing a poem",B:"Finding and fixing errors",C:"Installing a monitor",D:"Making a password"}, correctAnswer:"B", explanation:"Debugging is the process of finding and fixing bugs." },
    { text: "Which is commonly used to store multiple items?", options: {A:"List",B:"Comment",C:"Operator",D:"Keyword"}, correctAnswer:"A", explanation:"A list stores multiple items in one collection." }
  ]
};

function normalizeQuestions(items, topic) {
  return items.map(q => ({
    text: String(q.text),
    options: q.options,
    correctAnswer: q.correctAnswer,
    explanation: String(q.explanation || ""),
    topic
  }));
}

async function generateQuestions(topic, count, difficulty) {
  if (process.env.OPENAI_API_KEY) {
    try {
      const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
      const response = await client.chat.completions.create({
        model: "gpt-4o-mini",
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: "Create educational multiple-choice questions. Return JSON only: {\"questions\":[{\"text\":\"...\",\"options\":{\"A\":\"...\",\"B\":\"...\",\"C\":\"...\",\"D\":\"...\"},\"correctAnswer\":\"A\",\"explanation\":\"...\"}]}. Exactly one correct option. Keep explanations short." },
          { role: "user", content: `Topic: ${topic}. Count: ${count}. Difficulty: ${difficulty}.` }
        ]
      });
      const parsed = JSON.parse(response.choices[0].message.content);
      if (!Array.isArray(parsed.questions) || parsed.questions.length === 0) throw new Error("Invalid AI response");
      return normalizeQuestions(parsed.questions.slice(0, count), topic);
    } catch (error) {
      console.warn("AI generation failed; using sample questions:", error.message);
    }
  }
  const key = topic.toLowerCase().includes("python") ? "python basics" : "default";
  return normalizeQuestions(samples[key].slice(0, Math.min(count, samples[key].length)), topic);
}

module.exports = { generateQuestions };
