import { useState, useRef, useCallback } from "react";

let pdfjsLib = null;

async function getPdfJs() {
  if (pdfjsLib) return pdfjsLib;
  return new Promise((resolve, reject) => {
    if (window.pdfjsLib) {
      pdfjsLib = window.pdfjsLib;
      resolve(pdfjsLib);
      return;
    }
    const script = document.createElement("script");
    script.src =
      "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js";
    script.onload = () => {
      window.pdfjsLib.GlobalWorkerOptions.workerSrc =
        "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
      pdfjsLib = window.pdfjsLib;
      resolve(pdfjsLib);
    };
    script.onerror = reject;
    document.head.appendChild(script);
  });
}

async function renderPageThumb(pdfDoc, pageNum, width = 120) {
  const page = await pdfDoc.getPage(pageNum);
  const viewport = page.getViewport({ scale: 1 });
  const scale = width / viewport.width;
  const scaled = page.getViewport({ scale });
  const canvas = document.createElement("canvas");
  canvas.width = Math.floor(scaled.width);
  canvas.height = Math.floor(scaled.height);
  await page.render({
    canvasContext: canvas.getContext("2d"),
    viewport: scaled,
  }).promise;
  return {
    dataUrl: canvas.toDataURL("image/jpeg", 0.7),
    aspectRatio: scaled.height / scaled.width,
  };
}

const STAGE = { SELECT: "select", ARRANGE: "arrange", DONE: "done" };

export default function MergePdf() {
  const [stage, setStage] = useState(STAGE.SELECT);
  const [rawFiles, setRawFiles] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMsg, setLoadingMsg] = useState("");
  const [statusMsg, setStatusMsg] = useState("");
  const [statusType, setStatusType] = useState("info");

  const [pages, setPages] = useState([]);

  const dragIdx = useRef(null);
  const dragOverIdx = useRef(null);
  const [draggingPageId, setDraggingPageId] = useState(null);
  const [dragOverId, setDragOverId] = useState(null);

  const inputRef = useRef(null);

  const showStatus = useCallback((msg, type = "info", ttl = 5000) => {
    setStatusMsg(msg);
    setStatusType(type);
    if (ttl) setTimeout(() => setStatusMsg(""), ttl);
  }, []);

  const addFiles = useCallback(
    (incoming) => {
      const pdfs = Array.from(incoming).filter(
        (f) => f.type === "application/pdf",
      );
      if (!pdfs.length) {
        showStatus("Only PDF files are accepted.", "error");
        return;
      }
      setStatusMsg("");
      setRawFiles((prev) => {
        const names = new Set(prev.map((f) => f.name));
        return [...prev, ...pdfs.filter((f) => !names.has(f.name))];
      });
    },
    [showStatus],
  );

  const onDrop = useCallback(
    (e) => {
      e.preventDefault();
      setIsDragging(false);
      addFiles(e.dataTransfer.files);
    },
    [addFiles],
  );
  const onDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const loadPages = async () => {
    if (rawFiles.length < 2) {
      showStatus("Add at least 2 PDFs.", "error");
      return;
    }
    setIsLoading(true);
    setLoadingMsg("Loading pdf.js...");
    try {
      const lib = await getPdfJs();
      const allPages = [];
      for (let fi = 0; fi < rawFiles.length; fi++) {
        const file = rawFiles[fi];
        setLoadingMsg(
          `Reading "${file.name}"... (${fi + 1}/${rawFiles.length})`,
        );
        const ab = await file.arrayBuffer();
        const pdfDoc = await lib.getDocument({ data: ab }).promise;
        for (let pn = 1; pn <= pdfDoc.numPages; pn++) {
          setLoadingMsg(
            `Rendering "${file.name}" page ${pn}/${pdfDoc.numPages}...`,
          );
          const { dataUrl, aspectRatio } = await renderPageThumb(pdfDoc, pn);
          allPages.push({
            id: `${fi}-${pn}-${Math.random()}`,
            fileIndex: fi,
            fileName: file.name,
            pageNum: pn,
            thumb: dataUrl,
            aspectRatio,
          });
        }
      }
      setPages(allPages);
      setStage(STAGE.ARRANGE);
    } catch (err) {
      console.error(err);
      showStatus(`Failed to load PDFs. ${err.message}`, "error");
    } finally {
      setIsLoading(false);
      setLoadingMsg("");
    }
  };

  const movePage = (index, dir) => {
    const target = index + dir;
    if (target < 0 || target >= pages.length) return;
    setPages((prev) => {
      const next = [...prev];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const handlePageDragStart = (e, index, id) => {
    dragIdx.current = index;
    setDraggingPageId(id);
    e.dataTransfer.effectAllowed = "move";
  };
  const handlePageDragEnter = (index, id) => {
    dragOverIdx.current = index;
    setDragOverId(id);
  };
  const handlePageDragOver = (e) => e.preventDefault();
  const handlePageDrop = (e) => {
    e.preventDefault();
    const from = dragIdx.current;
    const to = dragOverIdx.current;
    if (from === null || to === null || from === to) {
      resetDrag();
      return;
    }
    setPages((prev) => {
      const next = [...prev];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next;
    });
    resetDrag();
  };
  const resetDrag = () => {
    dragIdx.current = null;
    dragOverIdx.current = null;
    setDraggingPageId(null);
    setDragOverId(null);
  };

  const removePage = (index) =>
    setPages((prev) => prev.filter((_, i) => i !== index));

  const handleMerge = async () => {
    if (!pages.length) return;
    setIsLoading(true);
    setLoadingMsg("Building merged PDF...");
    try {
      const { PDFDocument } = await import("pdf-lib");

      const srcDocs = {};
      for (let fi = 0; fi < rawFiles.length; fi++) {
        const ab = await rawFiles[fi].arrayBuffer();
        srcDocs[fi] = await PDFDocument.load(ab);
      }

      const merged = await PDFDocument.create();
      for (const pg of pages) {
        const src = srcDocs[pg.fileIndex];
        const [copied] = await merged.copyPages(src, [pg.pageNum - 1]);
        merged.addPage(copied);
      }

      const bytes = await merged.save();
      const blob = new Blob([bytes], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "merged.pdf";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      setStage(STAGE.DONE);
      showStatus(
        `merged.pdf downloaded - ${pages.length} pages.`,
        "success",
        0,
      );
    } catch (err) {
      console.error(err);
      showStatus(`Merge failed: ${err.message}`, "error");
    } finally {
      setIsLoading(false);
      setLoadingMsg("");
    }
  };

  const reset = () => {
    setRawFiles([]);
    setPages([]);
    setStage(STAGE.SELECT);
    setStatusMsg("");
  };

  const FILE_COLORS = [
    "bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/25 dark:text-emerald-300 dark:border-emerald-800/50",
    "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/25 dark:text-amber-300 dark:border-amber-800/50",
    "bg-stone-100 text-stone-800 border-stone-300 dark:bg-stone-800/40 dark:text-stone-300 dark:border-stone-700",
    "bg-teal-50 text-teal-800 border-teal-200 dark:bg-teal-950/25 dark:text-teal-300 dark:border-teal-800/50",
    "bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/25 dark:text-rose-300 dark:border-rose-800/50",
    "bg-orange-50 text-orange-800 border-orange-200 dark:bg-orange-950/25 dark:text-orange-300 dark:border-orange-800/50",
  ];
  const fileColor = (fi) => FILE_COLORS[fi % FILE_COLORS.length];

  return (
    <div className="w-full max-w-[780px] mx-auto p-6 sm:p-10 text-center flex flex-col justify-center items-center bg-[#FCFBF8] dark:bg-[#191816] border border-[#E4DFD6] dark:border-[#2C2A27] rounded-2xl shadow-[0_12px_36px_rgba(24,24,27,0.05)] overflow-hidden">
      <style>{`
        .thumb-card { transition: box-shadow .15s, transform .15s, opacity .15s; }
        .thumb-card:hover { box-shadow: 0 8px 24px rgba(4,120,87,.12); transform: translateY(-2px); }
        .thumb-card.dragging { opacity: .35; transform: scale(.96); }
        .thumb-card.drag-over { box-shadow: 0 0 0 2px #047857; }
        .grip { cursor: grab; } .grip:active { cursor: grabbing; }
        .page-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(130px, 1fr)); gap: 12px; }
        @keyframes fadeIn { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:none} }
        .fade-in { animation: fadeIn .3s ease both; }
        .spinner { width:18px;height:18px;border:2.5px solid rgba(255,255,255,.3);border-top-color:#fff;border-radius:50%;animation:spin .7s linear infinite; }
        @keyframes spin { to{transform:rotate(360deg)} }
      `}</style>

      <div className="merge-root w-full">
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F2EFE8] dark:bg-[#22201D] border border-[#E4DFD6] dark:border-[#2C2A27] mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400" />
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] font-semibold text-stone-600 dark:text-stone-400">
              Studio Workspace
            </span>
          </div>
          <h1 className="font-display mb-2.5 text-zinc-900 dark:text-[#F4F1EA] text-3xl sm:text-4xl font-semibold tracking-tight leading-tight">
            Merge PDFs
          </h1>
          <p className="text-stone-600 dark:text-stone-400 text-sm max-w-md mx-auto leading-relaxed">
            {stage === STAGE.SELECT &&
              "Upload PDFs, then arrange pages exactly how you want them."}
            {stage === STAGE.ARRANGE &&
              `${pages.length} pages loaded — drag or use arrows to reorder, then merge.`}
            {stage === STAGE.DONE && "Your merged PDF is ready!"}
          </p>
        </div>

        {stage === STAGE.SELECT && (
          <div className="fade-in w-full">
            <div
              className={`w-full border-2 border-dashed rounded-2xl p-7 mb-6 cursor-pointer transition-all duration-200 flex flex-col items-center justify-center select-none ${
                isDragging
                  ? "border-emerald-600 bg-emerald-50/70 dark:bg-emerald-950/20 scale-[1.01]"
                  : "border-[#D6CFC3] dark:border-[#34312D] bg-[#F7F5F0]/75 dark:bg-[#141312] hover:border-emerald-600/70 dark:hover:border-emerald-500/70 hover:bg-[#F2EFE8]/80 dark:hover:bg-[#1D1B18]"
              }`}
              onDrop={onDrop}
              onDragOver={onDragOver}
              onDragLeave={() => setIsDragging(false)}
              onClick={() => inputRef.current?.click()}
            >
              <input
                ref={inputRef}
                type="file"
                accept="application/pdf"
                multiple
                className="hidden"
                onChange={(e) => {
                  addFiles(e.target.files);
                  e.target.value = "";
                }}
              />
              <div className="w-16 h-16 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/70 dark:border-emerald-800/50 text-emerald-700 dark:text-emerald-400 flex items-center justify-center mb-5 shadow-2xs">
                <svg
                  width="32"
                  height="32"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path
                    d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <polyline
                    points="14,2 14,8 20,8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <line x1="12" y1="18" x2="12" y2="12" strokeLinecap="round" />
                  <line x1="9" y1="15" x2="15" y2="15" strokeLinecap="round" />
                </svg>
              </div>
              <span className="font-display text-lg sm:text-xl text-zinc-900 dark:text-[#F4F1EA] font-semibold mb-1.5">
                {isDragging
                  ? "Drop your PDFs here"
                  : rawFiles.length
                    ? "+ Add more PDFs"
                    : "Choose PDF files or drag & drop"}
              </span>
              <span className="text-xs sm:text-sm text-stone-500 dark:text-stone-400">
                PDF only — multiple files supported
              </span>
            </div>

            {rawFiles.length > 0 && (
              <div className="mb-6 space-y-2.5">
                <div className="flex justify-between items-center font-mono text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                  <span>
                    {rawFiles.length} file{rawFiles.length !== 1 ? "s" : ""}
                  </span>
                  <button
                    onClick={() => setRawFiles([])}
                    className="text-xs text-rose-600 hover:text-rose-700 font-semibold transition-colors cursor-pointer"
                  >
                    Clear all
                  </button>
                </div>
                {rawFiles.map((f, i) => (
                  <div
                    key={f.name}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl border text-sm ${fileColor(
                      i,
                    )}`}
                  >
                    <span className="font-semibold font-mono text-xs w-5 text-center">
                      {i + 1}
                    </span>
                    <svg
                      className="w-4 h-4 shrink-0"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path
                        d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <polyline
                        points="14,2 14,8 20,8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    <span
                      className="flex-1 truncate font-semibold text-left"
                      title={f.name}
                    >
                      {f.name}
                    </span>
                    <span className="font-mono text-xs opacity-70 shrink-0">
                      {(f.size / 1024).toFixed(0)} KB
                    </span>
                    <button
                      onClick={() =>
                        setRawFiles((prev) => prev.filter((_, j) => j !== i))
                      }
                      className="opacity-60 hover:opacity-100 transition-opacity text-xs px-1 cursor-pointer font-bold"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            )}

            {statusMsg && (
              <p
                className={`text-sm mb-4 font-semibold ${
                  statusType === "error"
                    ? "text-rose-600"
                    : "text-stone-600 dark:text-stone-400"
                }`}
              >
                {statusMsg}
              </p>
            )}

            <button
              onClick={loadPages}
              disabled={rawFiles.length < 2 || isLoading}
              className="w-full py-3.5 rounded-xl font-semibold text-white text-sm sm:text-base transition-all bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 disabled:bg-[#E7E2D8] dark:disabled:bg-[#262421] disabled:text-stone-400 dark:disabled:text-stone-500 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer"
            >
              {isLoading ? (
                <>
                  <div className="spinner" />
                  {loadingMsg || "Loading..."}
                </>
              ) : (
                <>Load Pages &amp; Arrange &rarr;</>
              )}
            </button>
            {rawFiles.length === 1 && (
              <p className="text-center font-mono text-xs text-amber-700 dark:text-amber-400 font-medium mt-3">
                Add at least one more PDF to continue.
              </p>
            )}
          </div>
        )}

        {stage === STAGE.ARRANGE && (
          <div className="fade-in w-full text-left">
            <div className="flex flex-wrap gap-2 mb-5">
              {rawFiles.map((f, i) => (
                <span
                  key={f.name}
                  className={`text-xs px-3 py-1 rounded-lg border font-semibold ${fileColor(
                    i,
                  )}`}
                >
                  {f.name.length > 22 ? `${f.name.slice(0, 20)}...` : f.name}
                </span>
              ))}
            </div>

            <p className="text-xs text-stone-600 dark:text-stone-400 mb-5 flex items-center gap-2 font-medium">
              <svg
                className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              Drag pages to reorder, or use ▲▼ arrows. Click ✕ to remove a page.
            </p>

            <div className="page-grid mb-8">
              {pages.map((pg, idx) => (
                <div
                  key={pg.id}
                  draggable
                  onDragStart={(e) => handlePageDragStart(e, idx, pg.id)}
                  onDragEnter={() => handlePageDragEnter(idx, pg.id)}
                  onDragOver={handlePageDragOver}
                  onDrop={handlePageDrop}
                  onDragEnd={resetDrag}
                  className={`thumb-card bg-[#FCFBF8] dark:bg-[#141312] rounded-xl border overflow-hidden select-none relative ${
                    draggingPageId === pg.id
                      ? "dragging border-emerald-600 ring-2 ring-emerald-600/20"
                      : "border-[#E4DFD6] dark:border-[#2C2A27]"
                  } ${
                    dragOverId === pg.id && draggingPageId !== pg.id
                      ? "drag-over"
                      : ""
                  }`}
                >
                  <div className="grip flex items-center justify-center h-6 bg-[#F2EFE8] dark:bg-[#1D1B18] border-b border-[#E4DFD6] dark:border-[#2C2A27]">
                    <svg
                      className="w-4 h-4 text-stone-400 dark:text-stone-500"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                    >
                      <circle cx="9" cy="7" r="1.5" />
                      <circle cx="15" cy="7" r="1.5" />
                      <circle cx="9" cy="12" r="1.5" />
                      <circle cx="15" cy="12" r="1.5" />
                      <circle cx="9" cy="17" r="1.5" />
                      <circle cx="15" cy="17" r="1.5" />
                    </svg>
                  </div>

                  <div
                    className="relative bg-[#F7F5F0] dark:bg-[#111110]"
                    style={{ paddingBottom: `${pg.aspectRatio * 100}%` }}
                  >
                    <img
                      src={pg.thumb}
                      alt={`${pg.fileName} p${pg.pageNum}`}
                      className="absolute inset-0 w-full h-full object-contain"
                      draggable={false}
                    />
                    <span className="absolute top-2 left-2 bg-emerald-700 text-white font-mono text-[10px] font-semibold rounded-md w-5 h-5 flex items-center justify-center shadow-sm">
                      {idx + 1}
                    </span>
                    <button
                      onClick={() => removePage(idx)}
                      className="absolute top-1.5 right-1.5 w-5 h-5 rounded-md bg-[#FCFBF8]/95 dark:bg-[#191816]/95 hover:bg-rose-600 hover:text-white text-stone-600 dark:text-stone-300 text-[10px] flex items-center justify-center shadow-sm transition-colors cursor-pointer border border-[#E4DFD6] dark:border-[#2C2A27]"
                    >
                      ✕
                    </button>
                  </div>

                  <div className="px-2.5 py-2 flex items-center justify-between gap-1 border-t border-[#E4DFD6] dark:border-[#2C2A27]">
                    <div className="min-w-0">
                      <p
                        className="text-[10px] text-stone-500 dark:text-stone-400 truncate leading-none font-medium"
                        title={pg.fileName}
                      >
                        {pg.fileName.length > 14
                          ? `${pg.fileName.slice(0, 12)}...`
                          : pg.fileName}
                      </p>
                      <p
                        className={`font-mono text-[10px] font-semibold mt-0.5 ${
                          fileColor(pg.fileIndex).split(" ")[1]
                        }`}
                      >
                        p.{pg.pageNum}
                      </p>
                    </div>
                    <div className="flex flex-col gap-0.5 shrink-0">
                      <button
                        onClick={() => movePage(idx, -1)}
                        disabled={idx === 0}
                        className="w-5 h-4 text-[9px] border border-[#E4DFD6] dark:border-[#2C2A27] rounded hover:bg-[#F2EFE8] dark:hover:bg-[#22201D] disabled:opacity-25 disabled:cursor-not-allowed flex items-center justify-center transition-colors cursor-pointer"
                      >
                        ▲
                      </button>
                      <button
                        onClick={() => movePage(idx, 1)}
                        disabled={idx === pages.length - 1}
                        className="w-5 h-4 text-[9px] border border-[#E4DFD6] dark:border-[#2C2A27] rounded hover:bg-[#F2EFE8] dark:hover:bg-[#22201D] disabled:opacity-25 disabled:cursor-not-allowed flex items-center justify-center transition-colors cursor-pointer"
                      >
                        ▼
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {statusMsg && (
              <p
                className={`text-sm mb-4 font-semibold ${
                  statusType === "error"
                    ? "text-rose-600"
                    : "text-emerald-700 dark:text-emerald-400"
                }`}
              >
                {statusMsg}
              </p>
            )}

            <div className="flex gap-3">
              <button
                onClick={reset}
                className="px-5 py-3 rounded-xl border border-[#E4DFD6] dark:border-[#2C2A27] bg-[#F7F5F0] dark:bg-[#141312] text-stone-700 dark:text-stone-300 font-semibold text-sm hover:bg-[#EFEBE3] dark:hover:bg-[#22201D] transition-colors cursor-pointer"
              >
                &larr; Start over
              </button>
              <button
                onClick={handleMerge}
                disabled={!pages.length || isLoading}
                className="flex-1 py-3 rounded-xl font-semibold text-white text-sm sm:text-base transition-all bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 disabled:bg-[#E7E2D8] dark:disabled:bg-[#262421] disabled:text-stone-400 dark:disabled:text-stone-500 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer"
              >
                {isLoading ? (
                  <>
                    <div className="spinner" />
                    {loadingMsg}
                  </>
                ) : (
                  <>Merge {pages.length} pages &rarr; Download PDF</>
                )}
              </button>
            </div>
          </div>
        )}

        {stage === STAGE.DONE && (
          <div className="fade-in flex flex-col items-center py-10 gap-4 text-center">
            <div className="w-16 h-16 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 flex items-center justify-center mb-1 border border-emerald-200 dark:border-emerald-800/60">
              <svg
                className="w-8 h-8 text-emerald-700 dark:text-emerald-400"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
              >
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
            <h2 className="font-display text-2xl font-semibold text-zinc-900 dark:text-[#F4F1EA]">
              merged.pdf downloaded!
            </h2>
            <p className="text-stone-600 dark:text-stone-400 text-sm font-medium">
              {statusMsg}
            </p>
            <button
              onClick={reset}
              className="mt-2 px-7 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              Merge more PDFs
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
