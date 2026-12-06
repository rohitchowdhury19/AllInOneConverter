import { useState, useRef } from "react";
import * as pdfjsLib from "pdfjs-dist/legacy/build/pdf";
import pdfWorker from "pdfjs-dist/legacy/build/pdf.worker.min.mjs?url";

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;

const ACTIONS = [
  { id: "rotate_left",  label: "Rotate Left",     icon: "↺" },
  { id: "rotate_right", label: "Rotate Right",    icon: "↻" },
  { id: "flip_h",       label: "Flip Horizontal", icon: "⇋" },
  { id: "flip_v",       label: "Flip Vertical",   icon: "⇅" },
];

const API = import.meta.env.VITE_API_URL ?? "http://localhost:5000";

export default function PdfRotateFlip() {
  const [file, setFile] = useState(null);
  const [scope, setScope] = useState("all");
  const [pages, setPages] = useState("");
  const [totalPages, setTotalPages] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [resultUrl, setResultUrl] = useState(null);
  const inputRef = useRef();

  const pickFile = async (f) => {
    if (!f) return;
    if (f.type !== "application/pdf" && !f.name.toLowerCase().endsWith(".pdf")) {
      setError("Only PDF files are accepted.");
      return;
    }

    setFile(f);
    setResultUrl(null);
    setError(null);
    setScope("all");
    setPages("");

    try {
      const bytes = await f.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: bytes }).promise;
      setTotalPages(pdf.numPages);
    } catch {
      setTotalPages(null);
      setError("Unable to read PDF page count.");
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    pickFile(e.dataTransfer.files[0]);
  };

  const transform = async (action) => {
    if (!file || loading) return;
    if (scope === "selection" && !pages.trim()) {
      setError("Enter pages like 1,3,7 or 1-10 for selected-page mode.");
      return;
    }

    setLoading(true);
    setError(null);
    setResultUrl(null);

    const fd = new FormData();
    fd.append("file", file);
    fd.append("action", action);
    fd.append("scope", scope);
    if (scope === "selection") fd.append("pages", pages.trim());

    try {
      const res = await fetch(`${API}/rotateFlipPdf`, { method: "POST", body: fd });
      if (!res.ok) {
        const { error: msg } = await res.json();
        throw new Error(msg ?? "Transformation failed");
      }
      const blob = await res.blob();
      setResultUrl(URL.createObjectURL(blob));
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const scopeLabel = scope === "all" ? "All" : "Selected";

  return (
    <div className="w-full max-w-[680px] mx-auto p-6 sm:p-10 text-center flex flex-col justify-center items-center bg-[#FCFBF8] dark:bg-[#191816] border border-[#E4DFD6] dark:border-[#2C2A27] rounded-2xl shadow-[0_12px_36px_rgba(24,24,27,0.05)]">
      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F2EFE8] dark:bg-[#22201D] border border-[#E4DFD6] dark:border-[#2C2A27] mb-4">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400" />
        <span className="font-mono text-[10px] uppercase tracking-[0.14em] font-semibold text-stone-600 dark:text-stone-400">
          Studio Workspace
        </span>
      </div>

      <h1 className="font-display text-3xl sm:text-4xl font-semibold text-zinc-900 dark:text-[#F4F1EA] mb-2.5 tracking-tight">
        PDF Rotate &amp; Flip
      </h1>
      <p className="text-stone-600 dark:text-stone-400 mb-8 text-sm max-w-md mx-auto leading-relaxed">
        Rotate or flip all pages, or only selected pages (e.g. 1,3,7 or 1-10).
        Processing runs in memory — nothing is stored on the server.
      </p>

      <div
        onDrop={handleDrop}
        onDragOver={(e) => e.preventDefault()}
        onClick={() => inputRef.current.click()}
        className="w-full border-2 border-dashed border-[#D6CFC3] dark:border-[#34312D] bg-[#F7F5F0]/75 dark:bg-[#141312] rounded-2xl p-9 flex flex-col items-center justify-center cursor-pointer hover:border-emerald-600/70 dark:hover:border-emerald-500/70 hover:bg-[#F2EFE8]/80 dark:hover:bg-[#1D1B18] transition-all mb-6"
      >
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf"
          className="hidden"
          onChange={(e) => pickFile(e.target.files[0])}
        />
        {file ? (
          <p className="text-zinc-900 dark:text-[#F4F1EA] font-semibold text-sm sm:text-base">
            {file.name}{" "}
            {typeof totalPages === "number" && (
              <span className="font-mono text-stone-500 dark:text-stone-400 text-xs">
                ({totalPages} page{totalPages !== 1 ? "s" : ""})
              </span>
            )}
            <span className="text-emerald-700 dark:text-emerald-400 text-xs font-mono uppercase tracking-wider ml-2">
              change
            </span>
          </p>
        ) : (
          <>
            <p className="font-display text-lg text-zinc-900 dark:text-[#F4F1EA] font-semibold">
              Click or drag &amp; drop a PDF here
            </p>
            <p className="font-mono text-xs text-stone-500 dark:text-stone-400 mt-1.5">
              PDF documents only
            </p>
          </>
        )}
      </div>

      {file && (
        <div className="w-full mb-6 p-4 rounded-xl border border-[#E4DFD6] dark:border-[#2C2A27] bg-[#F7F5F0] dark:bg-[#141312] text-left">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
            <span className="text-xs font-mono uppercase tracking-wider font-semibold text-stone-600 dark:text-stone-400">
              Apply action to:
            </span>
            <div className="flex rounded-xl border border-[#E4DFD6] dark:border-[#2C2A27] overflow-hidden">
              <button
                type="button"
                onClick={() => setScope("all")}
                className={`px-3.5 py-1.5 text-xs font-semibold cursor-pointer transition-colors ${
                  scope === "all"
                    ? "bg-emerald-700 dark:bg-emerald-600 text-white"
                    : "bg-[#FCFBF8] dark:bg-[#191816] text-stone-600 dark:text-stone-300"
                }`}
              >
                All pages
              </button>
              <button
                type="button"
                onClick={() => setScope("selection")}
                className={`px-3.5 py-1.5 text-xs font-semibold cursor-pointer transition-colors ${
                  scope === "selection"
                    ? "bg-emerald-700 dark:bg-emerald-600 text-white"
                    : "bg-[#FCFBF8] dark:bg-[#191816] text-stone-600 dark:text-stone-300"
                }`}
              >
                Selected pages
              </button>
            </div>
          </div>

          {scope === "selection" && (
            <input
              type="text"
              value={pages}
              onChange={(e) => setPages(e.target.value)}
              placeholder="e.g. 1,3,7 or 1-10 or 1-3,7,10-12"
              className="w-full rounded-xl border border-[#E4DFD6] dark:border-[#2C2A27] bg-[#FCFBF8] dark:bg-[#191816] px-3.5 py-2.5 text-sm text-zinc-900 dark:text-[#F4F1EA] focus:outline-none focus:border-emerald-600"
            />
          )}
        </div>
      )}

      <div className="w-full grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {ACTIONS.map(({ id, label, icon }) => (
          <button
            key={id}
            onClick={() => transform(id)}
            disabled={!file || loading}
            className={`flex flex-col items-center justify-center gap-1.5 p-4 rounded-xl border text-xs sm:text-sm font-semibold transition-all ${
              file && !loading
                ? "border-[#E4DFD6] dark:border-[#2C2A27] bg-[#F7F5F0] dark:bg-[#141312] text-zinc-900 dark:text-[#F4F1EA] hover:bg-emerald-700 hover:border-emerald-700 hover:text-white dark:hover:bg-emerald-600 cursor-pointer"
                : "border-[#E4DFD6] dark:border-[#2C2A27] bg-[#F2EFE8]/60 dark:bg-[#141312]/50 text-stone-400 dark:text-stone-600 cursor-not-allowed"
            }`}
          >
            <span className="text-xl">{icon}</span>
            <span>
              {label} ({scopeLabel})
            </span>
          </button>
        ))}
      </div>

      {loading && (
        <p className="font-mono text-xs text-emerald-700 dark:text-emerald-400 mb-4 animate-pulse">
          Processing…
        </p>
      )}
      {error && (
        <p className="text-rose-600 dark:text-rose-400 text-sm font-medium mb-4">
          Error: {error}
        </p>
      )}

      {resultUrl && (
        <div className="w-full flex flex-col items-center">
          <div className="w-full rounded-xl border border-emerald-200 dark:border-emerald-800/60 p-4 bg-emerald-50/70 dark:bg-emerald-950/30 text-center text-emerald-900 dark:text-emerald-300 text-sm font-medium mb-4">
            PDF transformation complete. Download your file below.
          </div>
          <a
            href={resultUrl}
            download={`${file.name.replace(/\.pdf$/i, "")}_transformed.pdf`}
            className="px-6 py-3 bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white text-sm font-semibold rounded-xl transition-colors"
          >
            Download PDF
          </a>
        </div>
      )}
    </div>
  );
}
