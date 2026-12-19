import { supabase } from "../config/supabase";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

async function getAuthHeaders() {
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session?.access_token) {
    throw new Error("You must be signed in to perform this action.");
  }

  return {
    Authorization: `Bearer ${session.access_token}`,
  };
}

async function handleResponse(res) {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed with status ${res.status}`);
  }
  return data;
}

export async function fetchDocuments() {
  const headers = await getAuthHeaders();
  const res = await fetch(`${API_URL}/api/documents`, { headers });
  return handleResponse(res);
}

export async function uploadDocument(file) {
  const headers = await getAuthHeaders();
  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch(`${API_URL}/api/documents/upload`, {
    method: "POST",
    headers,
    body: formData,
  });
  return handleResponse(res);
}

export async function getDocumentUrl(documentId) {
  const headers = await getAuthHeaders();
  const res = await fetch(`${API_URL}/api/documents/${documentId}/url`, {
    headers,
  });
  return handleResponse(res);
}

export async function deleteDocument(documentId) {
  const headers = await getAuthHeaders();
  const res = await fetch(`${API_URL}/api/documents/${documentId}`, {
    method: "DELETE",
    headers,
  });
  return handleResponse(res);
}

export async function askQuestion({ question, documentId = null }) {
  const headers = await getAuthHeaders();
  const res = await fetch(`${API_URL}/api/chat/ask`, {
    method: "POST",
    headers: {
      ...headers,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ question, documentId }),
  });
  return handleResponse(res);
}