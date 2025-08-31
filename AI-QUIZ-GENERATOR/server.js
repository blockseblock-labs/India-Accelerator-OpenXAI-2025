import express from "express";
import bodyParser from "body-parser";
import cors from "cors";
import ollama from "ollama";

const app = express();
app.use(cors());
app.use(bodyParser.json());

// API route to generate MCQs
app.post("/generate-mcq", async (req, res) => {
  const { text, count } = req.body;

  const prompt = `
  Generate ${count} multiple-choice questions from the following text.
  Each question should have 4 options and specify the correct answer.
  Return the response strictly in JSON format as an array of objects:
  [
    {
      "q": "Question text",
      "options": ["A", "B", "C", "D"],
      "correct": 1
    }
  ]

  Text: """${text}"""
  `;

  try {
    const response = await ollama.chat({
      model: "mistral:instruct", // you can replace with llama2 or mixtral
      messages: [{ role: "user", content: prompt }]
    });

    // The Ollama response comes as a stream by default,
    // so we collect the message content
    let output = response.message.content;

    // Try parsing JSON
    let parsed;
    try {
      parsed = JSON.parse(output);
    } catch (e) {
      console.error("Parsing error:", e);
      return res.status(500).json({ error: "Model did not return valid JSON", raw: output });
    }

    res.json(parsed);
  } catch (err) {
    console.error("Ollama error:", err);
    res.status(500).json({ error: "Failed to generate MCQs" });
  }
});

// Start server
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});