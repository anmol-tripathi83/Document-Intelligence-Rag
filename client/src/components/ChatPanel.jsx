import { useState, useRef, useEffect } from "react";
import { Send, Loader2, BookOpen, Sparkles } from "lucide-react";
import SourceCitationCard from "./SourceCitationCard";

export default function ChatPanel({
  messages,
  activeDocument,
  hasDocuments,
  asking,
  onAsk,
  onOpenPdf,
}) {
  const [question, setQuestion] = useState("");
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, asking]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!question.trim() || asking || !hasDocuments) return;
    onAsk(question.trim());
    setQuestion("");
  };

  return (
    <section className="flex-1 flex flex-col min-w-0 bg-slate-50">
      {/* Scope Banner */}
      <div className="px-5 py-3 bg-white border-b border-slate-200 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <BookOpen className="w-4 h-4 text-indigo-600 shrink-0" />
          <span className="text-xs font-medium text-slate-500 shrink-0">
            Search Scope:
          </span>
          <span className="text-xs font-semibold text-slate-900 truncate">
            {activeDocument
              ? activeDocument.file_name
              : "All Uploaded PDFs"}
          </span>
        </div>
        <span className="text-[11px] text-slate-400 hidden sm:inline">
          Answers are strictly grounded in retrieved PDF passages
        </span>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center max-w-md mx-auto py-12">
            <div className="w-12 h-12 rounded-2xl bg-indigo-100 text-indigo-600 flex items-center justify-center mb-4">
              <Sparkles className="w-6 h-6" />
            </div>
            <h3 className="text-base font-semibold text-slate-900">
              {hasDocuments
                ? "Ask anything about your PDF"
                : "Upload a PDF to get started"}
            </h3>
            <p className="text-sm text-slate-500 mt-1.5">
              {hasDocuments
                ? activeDocument
                  ? `Your questions will be answered using only "${activeDocument.file_name}" with exact page citations.`
                  : "Your questions will search across all your uploaded PDFs with source proof."
                : "Select a PDF from the left sidebar. Once indexed, you can ask questions and verify every answer against exact page excerpts."}
            </p>
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${
                msg.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              {msg.role === "user" ? (
                <div className="max-w-2xl rounded-2xl rounded-br-sm bg-indigo-600 text-white px-4 py-3 text-sm shadow-xs">
                  <p className="whitespace-pre-wrap">{msg.text}</p>
                  <p className="text-[10px] text-indigo-200 mt-1.5">
                    Scope: {msg.scopeLabel}
                  </p>
                </div>
              ) : (
                <div className="w-full max-w-3xl bg-white border border-slate-200 rounded-2xl rounded-bl-sm p-5 shadow-xs space-y-4">
                  <div className="text-sm leading-relaxed text-slate-800 whitespace-pre-wrap">
                    {msg.text}
                  </div>

                  {msg.citations && msg.citations.length > 0 && (
                    <div className="pt-3 border-t border-slate-100 space-y-2">
                      <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                        Source Proof ({msg.citations.length} retrieved passages)
                      </p>
                      <div className="space-y-2">
                        {msg.citations.map((citation) => (
                          <SourceCitationCard
                            key={`${citation.documentId}-${citation.sourceNumber}`}
                            citation={citation}
                            onOpenPdf={onOpenPdf}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))
        )}

        {asking && (
          <div className="flex justify-start">
            <div className="inline-flex items-center gap-2.5 bg-white border border-slate-200 rounded-2xl px-4 py-3 text-sm text-slate-600 shadow-xs">
              <Loader2 className="w-4 h-4 animate-spin text-indigo-600" />
              Searching PDF embeddings &amp; generating cited answer...
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input Bar */}
      <form
        onSubmit={handleSubmit}
        className="p-4 bg-white border-t border-slate-200"
      >
        <div className="max-w-4xl mx-auto flex items-center gap-2">
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            disabled={!hasDocuments || asking}
            placeholder={
              hasDocuments
                ? activeDocument
                  ? `Ask a question about ${activeDocument.file_name}...`
                  : "Ask a question across all your uploaded PDFs..."
                : "Upload a PDF first to ask questions..."
            }
            className="flex-1 rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 disabled:bg-slate-100 disabled:text-slate-400"
          />
          <button
            type="submit"
            disabled={!hasDocuments || asking || !question.trim()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-sm font-medium px-4 py-2.5 transition cursor-pointer"
          >
            <Send className="w-4 h-4" />
            Ask
          </button>
        </div>
      </form>
    </section>
  );
}