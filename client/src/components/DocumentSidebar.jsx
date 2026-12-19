import { useRef } from "react";
import {
  Upload,
  FileText,
  Trash2,
  ExternalLink,
  Layers,
  Loader2,
} from "lucide-react";

function formatBytes(bytes) {
  if (!bytes) return "0 KB";
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(0)} KB`;
  return `${(kb / 1024).toFixed(1)} MB`;
}

export default function DocumentSidebar({
  documents,
  selectedDocId,
  onSelectDoc,
  onUpload,
  onDelete,
  onOpenPdf,
  uploading,
  loadingDocs,
}) {
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      onUpload(file);
      e.target.value = "";
    }
  };

  return (
    <aside className="w-full lg:w-80 shrink-0 bg-white border-b lg:border-b-0 lg:border-r border-slate-200 flex flex-col">
      <div className="p-4 border-b border-slate-200">
        <input
          ref={fileInputRef}
          type="file"
          accept="application/pdf,.pdf"
          onChange={handleFileChange}
          className="hidden"
        />
        <button
          type="button"
          disabled={uploading}
          onClick={() => fileInputRef.current?.click()}
          className="w-full flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-medium py-2.5 px-4 transition cursor-pointer"
        >
          {uploading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Indexing PDF...
            </>
          ) : (
            <>
              <Upload className="w-4 h-4" />
              Upload PDF (Max 10 MB)
            </>
          )}
        </button>
        <p className="mt-2 text-[11px] text-slate-500 text-center">
          Text-based PDFs are split page-by-page and indexed for cited answers.
        </p>
      </div>

      <div className="p-3 border-b border-slate-200">
        <button
          type="button"
          onClick={() => onSelectDoc(null)}
          className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition cursor-pointer ${
            selectedDocId === null
              ? "bg-indigo-50 text-indigo-700 border border-indigo-200"
              : "text-slate-700 hover:bg-slate-100 border border-transparent"
          }`}
        >
          <span className="flex items-center gap-2">
            <Layers className="w-4 h-4" />
            All Uploaded PDFs
          </span>
          <span className="text-xs px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-600">
            {documents.length}
          </span>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        <p className="px-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          Your Documents
        </p>

        {loadingDocs ? (
          <div className="flex items-center justify-center py-8 text-slate-400 text-sm gap-2">
            <Loader2 className="w-4 h-4 animate-spin" />
            Loading PDFs...
          </div>
        ) : documents.length === 0 ? (
          <div className="text-center py-8 px-4 text-xs text-slate-500 border border-dashed border-slate-200 rounded-xl">
            No PDFs uploaded yet. Upload your first PDF above to start asking
            questions.
          </div>
        ) : (
          documents.map((doc) => {
            const isSelected = selectedDocId === doc.id;
            return (
              <div
                key={doc.id}
                onClick={() => onSelectDoc(doc.id)}
                className={`group rounded-xl p-3 border transition cursor-pointer ${
                  isSelected
                    ? "bg-indigo-50/70 border-indigo-300"
                    : "bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <FileText
                      className={`w-4 h-4 mt-0.5 shrink-0 ${
                        isSelected ? "text-indigo-600" : "text-slate-400"
                      }`}
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900 truncate">
                        {doc.file_name}
                      </p>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        {doc.page_count} pages &middot; {doc.chunk_count} chunks
                        &middot; {formatBytes(doc.file_size)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      title="Open original PDF"
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenPdf(doc.id);
                      }}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-white transition cursor-pointer"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      title="Delete PDF"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDelete(doc.id, doc.file_name);
                      }}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-white transition cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </aside>
  );
}