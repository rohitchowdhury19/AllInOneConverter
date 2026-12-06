import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { PDFDocument } from "pdf-lib";

const MAX_SIZE = 10 * 1024 * 1024;

const createId = () =>
  `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

const fileToPngBytes = async (file) => {
  if (file.type === "image/png") {
    return file.arrayBuffer();
  }

  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Canvas context not available");
  }
  ctx.drawImage(bitmap, 0, 0);

  const blob = await new Promise((resolve, reject) => {
    canvas.toBlob((result) => {
      if (result) resolve(result);
      else reject(new Error("Failed to convert image"));
    }, "image/png");
  });

  return blob.arrayBuffer();
};

function ImagePdf() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [statusType, setStatusType] = useState("info");
  const [draggedId, setDraggedId] = useState(null);
  const [dragOverId, setDragOverId] = useState(null);
  const fileInputRef = useRef(null);
  const dropAreaRef = useRef(null);

  useEffect(() => {
    return () => {
      items.forEach((item) => URL.revokeObjectURL(item.previewUrl));
    };
  }, [items]);

  const totalSize = useMemo(
    () => items.reduce((sum, item) => sum + item.file.size, 0),
    [items],
  );

  const addFiles = useCallback((selectedFiles) => {
    if (!selectedFiles || selectedFiles.length === 0) return;

    const nextItems = [];
    const rejected = [];

    selectedFiles.forEach((file) => {
      if (!file.type.startsWith("image/")) {
        rejected.push(`${file.name} (not an image)`);
        return;
      }

      if (file.size > MAX_SIZE) {
        rejected.push(`${file.name} (over 10MB)`);
        return;
      }

      const previewUrl = URL.createObjectURL(file);
      nextItems.push({ id: createId(), file, previewUrl });
    });

    if (rejected.length > 0) {
      setStatusMessage(`Skipped: ${rejected.join(", ")}`);
      setStatusType("error");
      setTimeout(() => setStatusMessage(""), 4000);
    }

    if (nextItems.length > 0) {
      setItems((prev) => [...prev, ...nextItems]);
      setStatusMessage(
        `Added ${nextItems.length} image${nextItems.length > 1 ? "s" : ""}.`,
      );
      setStatusType("success");
      setTimeout(() => setStatusMessage(""), 2500);
    }
  }, []);

  const handleFileChange = (event) => {
    addFiles(Array.from(event.target.files || []));
    event.target.value = "";
  };

  const handleDragEnter = (event) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(true);
  };

  const handleDragOver = (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (
      dropAreaRef.current &&
      !dropAreaRef.current.contains(event.relatedTarget)
    ) {
      setIsDragging(false);
    }
  };

  const handleDrop = (event) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(false);
    addFiles(Array.from(event.dataTransfer.files || []));
    event.dataTransfer.clearData();
  };

  const handleAreaClick = (event) => {
    if (
      event.target.tagName.toLowerCase() !== "label" &&
      !event.target.closest("label") &&
      event.target.tagName.toLowerCase() !== "button" &&
      !event.target.closest("button")
    ) {
      fileInputRef.current?.click();
    }
  };

  const moveItem = (index, direction) => {
    setItems((prev) => {
      const nextIndex = index + direction;
      if (nextIndex < 0 || nextIndex >= prev.length) return prev;
      const next = [...prev];
      const [moved] = next.splice(index, 1);
      next.splice(nextIndex, 0, moved);
      return next;
    });
  };

  const removeItem = (id) => {
    setItems((prev) => {
      const item = prev.find((entry) => entry.id === id);
      if (item) URL.revokeObjectURL(item.previewUrl);
      return prev.filter((entry) => entry.id !== id);
    });
  };

  const handleReorderDrop = (targetId) => {
    if (!draggedId || draggedId === targetId) return;
    setItems((prev) => {
      const currentIndex = prev.findIndex((item) => item.id === draggedId);
      const targetIndex = prev.findIndex((item) => item.id === targetId);
      if (currentIndex === -1 || targetIndex === -1) return prev;
      const next = [...prev];
      const [moved] = next.splice(currentIndex, 1);
      next.splice(targetIndex, 0, moved);
      return next;
    });
    setDraggedId(null);
    setDragOverId(null);
  };

  const clearAll = () => {
    items.forEach((item) => URL.revokeObjectURL(item.previewUrl));
    setItems([]);
    setStatusMessage("");
    setStatusType("info");
  };

  const createPdf = async (event) => {
    event.preventDefault();
    if (items.length === 0) {
      setStatusMessage("Please add at least one image.");
      setStatusType("error");
      setTimeout(() => setStatusMessage(""), 3000);
      return;
    }

    setLoading(true);
    setStatusMessage("Creating PDF...");
    setStatusType("info");

    try {
      const pdfDoc = await PDFDocument.create();

      for (const item of items) {
        const bytes = await fileToPngBytes(item.file);
        const image = await pdfDoc.embedPng(bytes);
        const page = pdfDoc.addPage([image.width, image.height]);
        page.drawImage(image, {
          x: 0,
          y: 0,
          width: image.width,
          height: image.height,
        });
      }

      const pdfBytes = await pdfDoc.save();
      const blob = new Blob([pdfBytes], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);

      const a = document.createElement("a");
      a.href = url;
      a.download = "images-to-pdf.pdf";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      setStatusMessage("Success! Your PDF has been created.");
      setStatusType("success");
    } catch (err) {
      console.error(err);
      setStatusMessage("Error: Failed to create PDF. See console for details.");
      setStatusType("error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-[640px] mx-auto p-6 sm:p-10 text-center flex flex-col justify-center items-center bg-[#FCFBF8] dark:bg-[#191816] border border-[#E4DFD6] dark:border-[#2C2A27] rounded-2xl shadow-[0_12px_36px_rgba(24,24,27,0.05)] overflow-hidden">
      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F2EFE8] dark:bg-[#22201D] border border-[#E4DFD6] dark:border-[#2C2A27] mb-4">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400" />
        <span className="font-mono text-[10px] uppercase tracking-[0.14em] font-semibold text-stone-600 dark:text-stone-400">
          Studio Workspace
        </span>
      </div>

      <h1 className="font-display mb-2.5 text-zinc-900 dark:text-[#F4F1EA] text-3xl sm:text-4xl font-semibold tracking-tight leading-tight">
        Image to PDF
      </h1>
      <p className="text-stone-600 dark:text-stone-400 text-sm mb-8 max-w-md mx-auto leading-relaxed">
        Convert multiple images into a single PDF and arrange them in the exact order you want.
      </p>

      <form onSubmit={createPdf} className="w-full flex flex-col items-center">
        <div
          ref={dropAreaRef}
          className={`w-full border-2 border-dashed rounded-2xl p-7 mb-8 cursor-pointer transition-all duration-200 flex flex-col items-center justify-center select-none ${
            isDragging
              ? "border-emerald-600 bg-emerald-50/70 dark:bg-emerald-950/20 scale-[1.01]"
              : "border-[#D6CFC3] dark:border-[#34312D] bg-[#F7F5F0]/75 dark:bg-[#141312] hover:border-emerald-600/70 dark:hover:border-emerald-500/70 hover:bg-[#F2EFE8]/80 dark:hover:bg-[#1D1B18]"
          }`}
          onDragEnter={handleDragEnter}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={handleAreaClick}
        >
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={handleFileChange}
            id="image-pdf-input"
            ref={fileInputRef}
            className="hidden"
          />
          <label
            htmlFor="image-pdf-input"
            className="flex flex-col items-center text-stone-700 dark:text-stone-300 cursor-pointer font-medium w-full"
          >
            <div className="w-16 h-16 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/70 dark:border-emerald-800/50 text-emerald-700 dark:text-emerald-400 flex items-center justify-center mb-5 shadow-2xs">
              <svg
                width="32"
                height="32"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M4 16L8.58579 11.4142C9.36683 10.6332 10.6332 10.6332 11.4142 11.4142L16 16M14 14L15.5858 12.4142C16.3668 11.6332 17.6332 11.6332 18.4142 12.4142L20 14"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M14 8H14.01"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M4 6C4 4.89543 4.89543 4 6 4H18C19.1046 4 20 4.89543 20 6V18C20 19.1046 19.1046 20 18 20H6C4 20 4 19.1046 4 18V6Z"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <span className="font-display text-lg sm:text-xl text-zinc-900 dark:text-[#F4F1EA] font-semibold mb-1.5">
              Choose images or drag &amp; drop here
            </span>
            <span className="text-xs sm:text-sm text-stone-500 dark:text-stone-400">
              Supports PNG, JPG, GIF, WEBP and more. Up to 10MB each.
            </span>
          </label>
        </div>

        {items.length > 0 && (
          <div className="w-full mb-6">
            <div className="flex items-center justify-between font-mono text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400 mb-3">
              <span>
                {items.length} image{items.length > 1 ? "s" : ""} selected
              </span>
              <span>
                Total size: {(totalSize / (1024 * 1024)).toFixed(2)} MB
              </span>
            </div>

            <div className="flex flex-col gap-2.5">
              {items.map((item, index) => (
                <div
                  key={item.id}
                  className={`flex items-center gap-3.5 rounded-xl border p-3 transition-all bg-[#F7F5F0] dark:bg-[#141312] ${
                    dragOverId === item.id
                      ? "border-emerald-600 ring-2 ring-emerald-600/15"
                      : "border-[#E4DFD6] dark:border-[#2C2A27]"
                  }`}
                  draggable
                  onDragStart={() => setDraggedId(item.id)}
                  onDragOver={(event) => {
                    event.preventDefault();
                    setDragOverId(item.id);
                  }}
                  onDragLeave={() => setDragOverId(null)}
                  onDrop={() => handleReorderDrop(item.id)}
                >
                  <div className="flex items-center gap-2">
                    <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#EAE5DC] dark:bg-[#22201D] font-mono text-xs font-semibold text-stone-700 dark:text-stone-300">
                      {index + 1}
                    </div>
                    <button
                      type="button"
                      className="h-8 w-8 rounded-lg border border-[#E4DFD6] dark:border-[#2C2A27] bg-[#FCFBF8] dark:bg-[#191816] text-stone-500 dark:text-stone-400 cursor-grab active:cursor-grabbing flex items-center justify-center hover:bg-[#EFEBE3] dark:hover:bg-[#22201D]"
                      aria-label="Drag to reorder"
                    >
                      <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
                        <circle cx="5" cy="4" r="1.5" />
                        <circle cx="11" cy="4" r="1.5" />
                        <circle cx="5" cy="8" r="1.5" />
                        <circle cx="11" cy="8" r="1.5" />
                        <circle cx="5" cy="12" r="1.5" />
                        <circle cx="11" cy="12" r="1.5" />
                      </svg>
                    </button>
                  </div>
                  <div className="flex h-14 w-14 items-center justify-center rounded-lg bg-[#EFEBE3] dark:bg-[#22201D] overflow-hidden shrink-0">
                    <img
                      src={item.previewUrl}
                      alt={item.file.name}
                      className="h-14 w-14 object-cover"
                    />
                  </div>
                  <div className="flex-1 text-left overflow-hidden">
                    <p
                      className="truncate font-semibold text-zinc-900 dark:text-[#F4F1EA] text-sm"
                      title={item.file.name}
                    >
                      {item.file.name}
                    </p>
                    <p className="font-mono text-[11px] text-stone-500 dark:text-stone-400 mt-0.5">
                      {(item.file.size / 1024).toFixed(1)} KB
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => moveItem(index, -1)}
                      disabled={index === 0}
                      className="h-8 w-8 rounded-lg border border-[#E4DFD6] dark:border-[#2C2A27] text-stone-600 dark:text-stone-300 hover:bg-[#EFEBE3] dark:hover:bg-[#22201D] disabled:opacity-35 disabled:cursor-not-allowed flex items-center justify-center cursor-pointer"
                      aria-label="Move up"
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M12 19V5" />
                        <path d="M5 12l7-7 7 7" />
                      </svg>
                    </button>
                    <button
                      type="button"
                      onClick={() => moveItem(index, 1)}
                      disabled={index === items.length - 1}
                      className="h-8 w-8 rounded-lg border border-[#E4DFD6] dark:border-[#2C2A27] text-stone-600 dark:text-stone-300 hover:bg-[#EFEBE3] dark:hover:bg-[#22201D] disabled:opacity-35 disabled:cursor-not-allowed flex items-center justify-center cursor-pointer"
                      aria-label="Move down"
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M12 5v14" />
                        <path d="M19 12l-7 7-7-7" />
                      </svg>
                    </button>
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      className="h-8 w-8 rounded-lg border border-rose-200 dark:border-rose-900/50 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 flex items-center justify-center cursor-pointer transition-colors"
                      aria-label="Remove"
                    >
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="18" y1="6" x2="6" y2="18"></line>
                        <line x1="6" y1="6" x2="18" y2="18"></line>
                      </svg>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex w-full flex-col gap-3 sm:flex-row sm:gap-3.5 justify-center">
          <button
            type="submit"
            disabled={items.length === 0 || loading}
            className="flex-1 bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white py-3.5 px-7 rounded-xl cursor-pointer text-sm sm:text-base font-semibold transition-all duration-200 shadow-xs hover:enabled:-translate-y-0.5 disabled:bg-[#E7E2D8] dark:disabled:bg-[#262421] disabled:text-stone-400 dark:disabled:text-stone-500 disabled:cursor-not-allowed"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="inline-block w-4 h-4 border-2 border-white/30 rounded-full border-t-white animate-spin"></span>
                Creating...
              </span>
            ) : (
              "Convert to PDF"
            )}
          </button>
          <button
            type="button"
            onClick={clearAll}
            disabled={items.length === 0 || loading}
            className="flex-1 border border-[#E4DFD6] dark:border-[#2C2A27] bg-[#F7F5F0] dark:bg-[#141312] text-stone-700 dark:text-stone-300 py-3.5 px-7 rounded-xl text-sm sm:text-base font-semibold transition-colors hover:bg-[#EFEBE3] dark:hover:bg-[#22201D] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            Clear all
          </button>
        </div>

        {statusMessage && (
          <div className={`mt-7 w-full max-w-md p-3.5 rounded-xl flex items-center gap-3 border text-left ${
            statusType === "success"
              ? "bg-emerald-50/90 border-emerald-200 text-emerald-900 dark:bg-emerald-950/30 dark:border-emerald-800/60 dark:text-emerald-300"
              : statusType === "error"
              ? "bg-rose-50/90 border-rose-200 text-rose-900 dark:bg-rose-950/30 dark:border-rose-800/60 dark:text-rose-300"
              : "bg-amber-50/90 border-amber-200 text-amber-900 dark:bg-amber-950/30 dark:border-amber-800/60 dark:text-amber-300"
          }`}>
            <div className={`p-1.5 rounded-lg shrink-0 ${
              statusType === "success"
                ? "bg-emerald-600 text-white"
                : statusType === "error"
                ? "bg-rose-600 text-white"
                : "bg-amber-600 text-white"
            }`}>
              {statusType === "success" ? (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              ) : statusType === "error" ? (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="8" x2="12" y2="12" />
                  <line x1="12" y1="16" x2="12.01" y2="16" />
                </svg>
              ) : (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="16" x2="12" y2="12" />
                  <line x1="12" y1="8" x2="12.01" y2="8" />
                </svg>
              )}
            </div>
            <span className="text-xs sm:text-sm font-medium">{statusMessage}</span>
          </div>
        )}
      </form>
    </div>
  );
}

export default ImagePdf;
