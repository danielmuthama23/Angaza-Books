import { answerQuestion } from "../services/ragService.js";

export async function ask(req, res) {
  const { query } = req.body;
  if (!query || !query.trim()) return res.status(400).json({ error: "query is required" });
  const result = await answerQuestion(query.trim());
  res.json(result);
}
