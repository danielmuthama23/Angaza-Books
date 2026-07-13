/**
 * ragService.js
 * ------------------------------------------------------------------
 * Minimal retrieval-augmented generation for the customer AI
 * assistant. The "retrieval" step scores books in the live database
 * against the query (keyword overlap + a few heuristics for
 * "cheap"/"popular"/"rare" intents) instead of hand-waving with a
 * canned response. If OPENAI_API_KEY is set, the retrieved books are
 * passed to the LLM as grounding context ("generation" step); if not,
 * a templated composer produces the answer so the whole feature works
 * with zero external dependencies.
 * ------------------------------------------------------------------
 */
import { db } from "../config/db.js";

export function retrieveBooks(query, limit = 3) {
  const q = query.toLowerCase();
  const words = q.split(/\W+/).filter(Boolean);
  const scored = db.data.books.map((b) => {
    const hay = `${b.title} ${b.author} ${b.category} ${b.desc}`.toLowerCase();
    let score = words.reduce((s, w) => s + (hay.includes(w) ? 1 : 0), 0);
    if (/cheap|budget|afford/.test(q)) score += (30 - b.price) / 30;
    if (/popular|trending|best/.test(q)) score += (b.sold || 0) / 100;
    if (/rare|hard to find|out of print|collectible/.test(q)) score += b.stock <= b.threshold ? 0.6 : 0;
    return { book: b, score };
  });
  return scored.filter((s) => s.score > 0).sort((a, b) => b.score - a.score).slice(0, limit).map((s) => s.book);
}

function templatedAnswer(query, matches) {
  if (matches.length === 0) {
    const topSold = [...db.data.books].sort((a, b) => (b.sold || 0) - (a.sold || 0))[0];
    return `I couldn't find a close match in the catalogue for that. Right now our most popular title is "${topSold.title}" by ${topSold.author} — want a similar recommendation?`;
  }
  const named = matches.map((m) => `"${m.title}" by ${m.author} ($${m.price.toFixed(2)}, ${m.stock > 0 ? m.stock + " in stock" : "currently out of stock"})`);
  return `Based on the live catalogue, here's what fits best: ${named.join("; ")}. Want more detail on any of these, or a similar recommendation?`;
}

async function llmAnswer(query, matches) {
  const context = matches.map((m) => `- "${m.title}" by ${m.author}, ${m.category}, $${m.price}, ${m.stock} in stock. ${m.desc}`).join("\n");
  const body = {
    model: "gpt-4o-mini",
    messages: [
      { role: "system", content: "You are Angaza Books' in-store assistant. Answer only using the catalogue context provided. Be concise and warm, and mention specific titles/prices/stock when relevant." },
      { role: "user", content: `Catalogue context:\n${context}\n\nCustomer question: ${query}` },
    ],
    temperature: 0.4,
  };
  const resp = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.OPENAI_API_KEY}` },
    body: JSON.stringify(body),
  });
  if (!resp.ok) throw new Error(`OpenAI request failed: ${resp.status}`);
  const data = await resp.json();
  return data.choices?.[0]?.message?.content?.trim() || templatedAnswer(query, matches);
}

export async function answerQuestion(query) {
  await db.read();
  const matches = retrieveBooks(query);
  const answer = process.env.OPENAI_API_KEY ? await llmAnswer(query, matches).catch(() => templatedAnswer(query, matches)) : templatedAnswer(query, matches);
  return { answer, sources: matches };
}
