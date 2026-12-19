import { useState } from "react";
import { ChevronDown, ChevronUp, FileText, ExternalLink } from "lucide-react";

export default function SourceCitationCard({ citation, onOpenPdf }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="border border-slate-200 rounded-xl bg-slate-50 overflow-hidden">
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        className="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 text-left hover:bg-slate-100 transition cursor-pointer"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="shrink-0 inline-flex items-center justify-center px-2 py-0.5 rounded-md bg-indigo-100 text-indigo-700 text-xs font-semibold">
            Source {citation.sourceNumber}
          </span>
          <FileText className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <span className="text-xs font-medium text-slate-800 truncate">
            {citation.fileName}
          </span>
          <span className="shrink-0 text-xs text-slate-500">
            Page {citation.pageNumber}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700">
            {citation.similarity}% match
          </span>
          {expanded ? (
            <ChevronUp className="w-4 h-4 text-slate-500" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-500" />
          )}
        </div>
      </button>

      {expanded && (
        <div className="px-3.5 pb-3.5 pt-2 border-t border-slate-200 bg-white">
          <p className="text-xs leading-relaxed text-slate-700 whitespace-pre-wrap">
            &ldquo;{citation.snippet}&rdquo;
          </p>
          <div className="mt-2.5 flex justify-end">
            <button
              type="button"
              onClick={() => onOpenPdf(citation.documentId, citation.pageNumber)}
              className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700 cursor-pointer"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Open PDF (Page {citation.pageNumber})
            </button>
          </div>
        </div>
      )}
    </div>
  );
}