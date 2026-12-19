import { ai, GEMINI_MODEL } from "../config/gemini.js";
import { supabaseAdmin } from "../config/supabase.js";
import { embedQuery } from "./embeddingService.js";

const SYSTEM_INSTRUCTION = `You are a strict Document Intelligence assistant.
Rules you MUST follow:
1. Answer the user's question using ONLY the provided source excerpts.
2. Cite your claims inline using [Source 1], [Source 2], etc., matching the source numbers provided.
3. If the provided sources do not contain enough information to answer the question, state clearly: "I could not find this information in the uploaded document(s)." Do NOT guess or use outside knowledge.
4. Keep answers clear, direct, and well-structured.`;

export async function answerQuestionWithRag({ userId, question, documentId = null }) {
  const queryEmbedding = await embedQuery(question);

  const { data: matches, error } = await supabaseAdmin.rpc("match_document_chunks", {
    query_embedding: queryEmbedding,
    match_user_id: userId,
    match_document_id: documentId || null,
    match_threshold: 0.25,
    match_count: 6,
  });

  if (error) {
    throw new Error(`Vector search failed: ${error.message}`);
  }

  if (!matches || matches.length === 0) {
    return {
      answer:
        "I could not find any relevant passages in the selected document(s) to answer that question.",
      citations: [],
    };
  }

  const contextBlock = matches
    .map(
      (m, idx) =>
        `[Source ${idx + 1}] (File: ${m.file_name}, Page: ${m.page_number})\n${m.content}`
    )
    .join("\n\n---\n\n");

  const prompt = `SOURCES:\n${contextBlock}\n\nUSER QUESTION:\n${question}`;

  const response = await ai.models.generateContent({
    model: GEMINI_MODEL,
    contents: prompt,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      temperature: 0.2,
    },
  });

  const answer =
    response.text?.trim() ||
    "I generated an empty response. Please try rephrasing your question.";

  const citations = matches.map((m, idx) => ({
    sourceNumber: idx + 1,
    documentId: m.document_id,
    fileName: m.file_name,
    pageNumber: m.page_number,
    similarity: Number((m.similarity * 100).toFixed(1)),
    snippet: m.content,
  }));

  return { answer, citations };
}