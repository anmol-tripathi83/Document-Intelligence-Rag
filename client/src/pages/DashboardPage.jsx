import { useEffect, useState } from "react";
import { FileText, LogOut, AlertCircle } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import {
  fetchDocuments,
  uploadDocument,
  deleteDocument,
  getDocumentUrl,
  askQuestion,
} from "../services/api";
import DocumentSidebar from "../components/DocumentSidebar";
import ChatPanel from "../components/ChatPanel";

export default function DashboardPage() {
  const { user, signOut } = useAuth();
  const [documents, setDocuments] = useState([]);
  const [selectedDocId, setSelectedDocId] = useState(null);
  const [loadingDocs, setLoadingDocs] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [asking, setAsking] = useState(false);
  const [messages, setMessages] = useState([]);
  const [bannerError, setBannerError] = useState("");

  useEffect(() => {
    loadDocuments();
  }, []);

  const loadDocuments = async () => {
    setLoadingDocs(true);
    setBannerError("");
    try {
      const data = await fetchDocuments();
      const docs = data.documents || [];
      setDocuments(docs);
      // Default to the most recent PDF so single-PDF search is active immediately
      if (docs.length > 0) {
        setSelectedDocId((prev) =>
          prev && docs.some((d) => d.id === prev) ? prev : docs[0].id
        );
      } else {
        setSelectedDocId(null);
      }
    } catch (err) {
      setBannerError(err.message || "Failed to load documents.");
    } finally {
      setLoadingDocs(false);
    }
  };

  const handleUpload = async (file) => {
    setUploading(true);
    setBannerError("");
    try {
      const data = await uploadDocument(file);
      const newDoc = data.document;
      setDocuments((prev) => [newDoc, ...prev]);
      setSelectedDocId(newDoc.id);
    } catch (err) {
      setBannerError(err.message || "Failed to upload PDF.");
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (docId, fileName) => {
    const confirmed = window.confirm(`Delete "${fileName}" and its indexed data?`);
    if (!confirmed) return;

    setBannerError("");
    try {
      await deleteDocument(docId);
      setDocuments((prev) => {
        const remaining = prev.filter((d) => d.id !== docId);
        if (selectedDocId === docId) {
          setSelectedDocId(remaining[0]?.id ?? null);
        }
        return remaining;
      });
    } catch (err) {
      setBannerError(err.message || "Failed to delete document.");
    }
  };

  const handleOpenPdf = async (docId, pageNumber = null) => {
    setBannerError("");
    try {
      const { url } = await getDocumentUrl(docId);
      const targetUrl = pageNumber ? `${url}#page=${pageNumber}` : url;
      window.open(targetUrl, "_blank", "noopener,noreferrer");
    } catch (err) {
      setBannerError(err.message || "Failed to open PDF.");
    }
  };

  const handleAsk = async (questionText) => {
    setBannerError("");
    const activeDoc = documents.find((d) => d.id === selectedDocId) || null;
    const scopeLabel = activeDoc ? activeDoc.file_name : "All Uploaded PDFs";

    const userMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      text: questionText,
      scopeLabel,
    };

    setMessages((prev) => [...prev, userMessage]);
    setAsking(true);

    try {
      const data = await askQuestion({
        question: questionText,
        documentId: selectedDocId,
      });

      const aiMessage = {
        id: `ai-${Date.now()}`,
        role: "assistant",
        text: data.answer,
        citations: data.citations || [],
      };
      setMessages((prev) => [...prev, aiMessage]);
    } catch (err) {
      setBannerError(err.message || "Failed to get answer.");
    } finally {
      setAsking(false);
    }
  };

  const activeDocument = documents.find((d) => d.id === selectedDocId) || null;

  return (
    <div className="h-screen flex flex-col bg-slate-50">
      {/* Top Navbar */}
      <header className="h-14 shrink-0 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center">
            <FileText className="w-4 h-4" />
          </div>
          <span className="font-bold text-slate-900 text-sm sm:text-base">
            Document Intelligence RAG
          </span>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs text-slate-500 hidden sm:inline">
            {user?.email}
          </span>
          <button
            type="button"
            onClick={signOut}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700 transition cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </header>

      {/* Global Error Banner */}
      {bannerError && (
        <div className="bg-red-50 border-b border-red-200 px-4 py-2.5 flex items-center justify-between gap-2 text-xs text-red-700">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{bannerError}</span>
          </div>
          <button
            type="button"
            onClick={() => setBannerError("")}
            className="font-semibold hover:underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Main Split Workspace */}
      <main className="flex-1 flex flex-col lg:flex-row min-h-0">
        <DocumentSidebar
          documents={documents}
          selectedDocId={selectedDocId}
          onSelectDoc={setSelectedDocId}
          onUpload={handleUpload}
          onDelete={handleDelete}
          onOpenPdf={handleOpenPdf}
          uploading={uploading}
          loadingDocs={loadingDocs}
        />

        <ChatPanel
          messages={messages}
          activeDocument={activeDocument}
          hasDocuments={documents.length > 0}
          asking={asking}
          onAsk={handleAsk}
          onOpenPdf={handleOpenPdf}
        />
      </main>
    </div>
  );
}