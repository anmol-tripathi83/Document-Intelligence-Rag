import { extractText, getDocumentProxy } from "unpdf";

const CHUNK_SIZE = 1000;
const CHUNK_OVERLAP = 200;

function splitTextIntoChunks(text, chunkSize = CHUNK_SIZE, overlap = CHUNK_OVERLAP) {
  const cleaned = text.replace(/\s+/g, " ").trim();
  if (!cleaned) return [];

  const chunks = [];
  let start = 0;

  while (start < cleaned.length) {
    let end = Math.min(start + chunkSize, cleaned.length);

    // Avoid cutting words in half when possible
    if (end < cleaned.length) {
      const lastSpace = cleaned.lastIndexOf(" ", end);
      if (lastSpace > start + chunkSize * 0.6) {
        end = lastSpace;
      }
    }

    const slice = cleaned.slice(start, end).trim();
    if (slice.length > 0) {
      chunks.push(slice);
    }

    if (end >= cleaned.length) break;
    start = Math.max(end - overlap, start + 1);
  }

  return chunks;
}

export async function extractAndChunkPdf(buffer) {
  const pdf = await getDocumentProxy(new Uint8Array(buffer), {verbosity: 0});
  const { totalPages, text: pageTexts } = await extractText(pdf, {
    mergePages: false,
  });

  const chunks = [];
  let chunkIndex = 0;

  pageTexts.forEach((rawPageText, idx) => {
    const pageNumber = idx + 1;
    const pageChunks = splitTextIntoChunks(rawPageText || "");

    for (const content of pageChunks) {
      chunks.push({
        page_number: pageNumber,
        chunk_index: chunkIndex,
        content,
      });
      chunkIndex += 1;
    }
  });

  if (chunks.length === 0) {
    const err = new Error(
      "No readable text was found in this PDF. Scanned image-only PDFs are not supported yet."
    );
    err.status = 400;
    throw err;
  }

  return {
    pageCount: totalPages || pageTexts.length,
    chunks,
  };
}