import crypto from "crypto";
import { supabaseAdmin } from "../config/supabase.js";
import { extractAndChunkPdf } from "../services/pdfService.js";
import { embedDocumentChunks } from "../services/embeddingService.js";

const PDF_BUCKET = "pdfs";

export async function listDocuments(req, res) {
  try {
    const { data, error } = await supabaseAdmin
      .from("documents")
      .select("id, file_name, file_size, page_count, chunk_count, status, created_at")
      .eq("user_id", req.user.id)
      .order("created_at", { ascending: false });

    if (error) throw error;
    return res.json({ documents: data || [] });
  } catch (err) {
    console.error("listDocuments error:", err.message);
    return res.status(500).json({ error: "Failed to load documents." });
  }
}

export async function uploadDocument(req, res) {
  const userId = req.user.id;
  const file = req.file;

  if (!file) {
    return res.status(400).json({ error: "Please attach a PDF file." });
  }

  let uploadedStoragePath = null;
  let createdDocumentId = null;

  try {
    // 1. Extract and chunk text page-by-page first (fast fail on scanned PDFs)
    const { pageCount, chunks } = await extractAndChunkPdf(file.buffer);

    // 2. Upload original PDF to private Supabase Storage bucket
    const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, "_");
    uploadedStoragePath = `${userId}/${crypto.randomUUID()}-${safeName}`;

    const { error: storageError } = await supabaseAdmin.storage
      .from(PDF_BUCKET)
      .upload(uploadedStoragePath, file.buffer, {
        contentType: "application/pdf",
        upsert: false,
      });

    if (storageError) {
      throw new Error(`Storage upload failed: ${storageError.message}`);
    }

    // 3. Create document metadata row
    const { data: docRow, error: docError } = await supabaseAdmin
      .from("documents")
      .insert({
        user_id: userId,
        file_name: file.originalname,
        storage_path: uploadedStoragePath,
        file_size: file.size,
        page_count: pageCount,
        chunk_count: chunks.length,
        status: "processing",
      })
      .select()
      .single();

    if (docError) {
      throw new Error(`Database insert failed: ${docError.message}`);
    }
    createdDocumentId = docRow.id;

    // 4. Generate 768-dim Gemini embeddings for all chunks
    const embeddings = await embedDocumentChunks(chunks.map((c) => c.content));

    // 5. Insert chunks + embeddings into Supabase pgvector
    const chunkRows = chunks.map((chunk, idx) => ({
      document_id: createdDocumentId,
      user_id: userId,
      page_number: chunk.page_number,
      chunk_index: chunk.chunk_index,
      content: chunk.content,
      embedding: embeddings[idx],
    }));

    const { error: chunkInsertError } = await supabaseAdmin
      .from("document_chunks")
      .insert(chunkRows);

    if (chunkInsertError) {
      throw new Error(`Failed to store embeddings: ${chunkInsertError.message}`);
    }

    // 6. Mark document as ready
    const { data: readyDoc, error: updateError } = await supabaseAdmin
      .from("documents")
      .update({ status: "ready" })
      .eq("id", createdDocumentId)
      .select("id, file_name, file_size, page_count, chunk_count, status, created_at")
      .single();

    if (updateError) throw updateError;

    return res.status(201).json({
      message: "PDF uploaded and indexed successfully.",
      document: readyDoc,
    });
  } catch (err) {
    console.error("uploadDocument error:", err.message);

    // Clean up partial data if something failed mid-way
    if (createdDocumentId) {
      await supabaseAdmin.from("documents").delete().eq("id", createdDocumentId);
    }
    if (uploadedStoragePath) {
      await supabaseAdmin.storage.from(PDF_BUCKET).remove([uploadedStoragePath]);
    }

    return res.status(err.status || 500).json({
      error: err.message || "Failed to process PDF.",
    });
  }
}

export async function getDocumentSignedUrl(req, res) {
  try {
    const { id } = req.params;

    const { data: doc, error } = await supabaseAdmin
      .from("documents")
      .select("storage_path, file_name")
      .eq("id", id)
      .eq("user_id", req.user.id)
      .single();

    if (error || !doc) {
      return res.status(404).json({ error: "Document not found." });
    }

    const { data: signed, error: signError } = await supabaseAdmin.storage
      .from(PDF_BUCKET)
      .createSignedUrl(doc.storage_path, 300); // 5 minutes

    if (signError) throw signError;

    return res.json({ url: signed.signedUrl, fileName: doc.file_name });
  } catch (err) {
    console.error("getDocumentSignedUrl error:", err.message);
    return res.status(500).json({ error: "Failed to generate PDF link." });
  }
}

export async function deleteDocument(req, res) {
  try {
    const { id } = req.params;

    const { data: doc, error } = await supabaseAdmin
      .from("documents")
      .select("id, storage_path")
      .eq("id", id)
      .eq("user_id", req.user.id)
      .single();

    if (error || !doc) {
      return res.status(404).json({ error: "Document not found." });
    }

    await supabaseAdmin.storage.from(PDF_BUCKET).remove([doc.storage_path]);

    const { error: deleteError } = await supabaseAdmin
      .from("documents")
      .delete()
      .eq("id", id)
      .eq("user_id", req.user.id);

    if (deleteError) throw deleteError;

    return res.json({ message: "Document deleted." });
  } catch (err) {
    console.error("deleteDocument error:", err.message);
    return res.status(500).json({ error: "Failed to delete document." });
  }
}