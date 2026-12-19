import { answerQuestionWithRag } from "../services/ragService.js";

export async function askQuestion(req, res) {
  try {
    const { question, documentId } = req.body;

    if (!question || typeof question !== "string" || !question.trim()) {
      return res.status(400).json({ error: "Please enter a question." });
    }

    const result = await answerQuestionWithRag({
      userId: req.user.id,
      question: question.trim(),
      documentId: documentId || null,
    });

    return res.json(result);
  } catch (err) {
    console.error("askQuestion error:", err.message);
    return res.status(500).json({
      error: err.message || "Failed to generate an answer.",
    });
  }
}