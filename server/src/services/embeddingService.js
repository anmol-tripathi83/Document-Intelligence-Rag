import { ai, GEMINI_EMBEDDING_MODEL } from "../config/gemini.js";

const EMBEDDING_DIM = 768;
const BATCH_SIZE = 20;

export async function embedDocumentChunks(texts) {
  const allEmbeddings = [];

  for (let i = 0; i < texts.length; i += BATCH_SIZE) {
    const batch = texts.slice(i, i + BATCH_SIZE);

    const response = await ai.models.embedContent({
      model: GEMINI_EMBEDDING_MODEL,
      contents: batch,
      config: {
        outputDimensionality: EMBEDDING_DIM,
        taskType: "RETRIEVAL_DOCUMENT",
      },
    });

    if (!response.embeddings || response.embeddings.length !== batch.length) {
      throw new Error("Gemini returned an unexpected number of embeddings.");
    }

    for (const item of response.embeddings) {
      allEmbeddings.push(item.values);
    }
  }

  return allEmbeddings;
}

export async function embedQuery(question) {
  const response = await ai.models.embedContent({
    model: GEMINI_EMBEDDING_MODEL,
    contents: question,
    config: {
      outputDimensionality: EMBEDDING_DIM,
      taskType: "RETRIEVAL_QUERY",
    },
  });

  const values = response.embeddings?.[0]?.values;
  if (!values) {
    throw new Error("Failed to generate query embedding.");
  }

  return values;
}