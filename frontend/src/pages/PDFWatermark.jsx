import { useState, useRef, useCallback } from "react";
import { PDFDocument, rgb, StandardFonts } from "pdf-lib";

const POSITION_OPTIONS = [
  { value: "top-left", label: "Top Left" },
  { value: "top-right", label: "Top Right" },
  { value: "center", label: "Center" },
  { value: "bottom-left", label: "Bottom Left" },
  { value: "bottom-right", label: "Bottom Right" },
];

function PDFWatermark() {
  const [file, setFile] = useState(null);
  const [watermarkType, setWatermarkType] = useState("text");
  const [watermarkText, setWatermarkText] = useState("CONFIDENTIAL");
  const [watermarkImage, setWatermarkImage] = useState(null);
  const [position, setPosition] = useState("bottom-right");
  const [opacity, setOpacity] = useState(60);
  const [size, setSize] = useState(30);
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [statusType, setStatusType] = useState("info"); // info | success | error

  const inputRef = useRef(null);
  const imageInputRef = useRef(null);

  const resetStatus = () => {
    setStatusMessage("");
    setStatusType("info");
  };

  const handlePdfUpload = useCallback((incoming) => {
    const pdf = Array.from(incoming).find((f) => f.type === "application/pdf");
    if (!pdf) {
      setStatusMessage("Only PDF files are accepted.");
      setStatusType("error");
      return;
    }

    resetStatus();
    setFile(pdf);
  }, []);

  const onDrop = useCallback(
    (e) => {
      e.preventDefault();
      setIsDragging(false);
      handlePdfUpload(e.dataTransfer.files);
    },
    [handlePdfUpload]
  );

  const onDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const onDragLeave = () => setIsDragging(false);

  const clearFile = () => {
    setFile(null);
    resetStatus();
  };

  const clearWatermarkImage = () => {
    setWatermarkImage(null);
    resetStatus();
  };

  const handleWatermarkImageUpload = (e) => {
    const imageFile = e.target.files?.[0];
    if (!imageFile) return;

    if (!["image/png", "image/jpeg", "image/jpg"].includes(imageFile.type)) {
      setStatusMessage("Watermark image must be a PNG or JPG file.");
      setStatusType("error");
      return;
    }

    resetStatus();
    setWatermarkImage(imageFile);
  };

  const getPosition = (pageWidth, pageHeight, itemWidth, itemHeight) => {
    const margin = 28;

    switch (position) {
      case "top-left":
        return { x: margin, y: pageHeight - itemHeight - margin };
      case "top-right":
        return { x: pageWidth - itemWidth - margin, y: pageHeight - itemHeight - margin };
      case "center":
        return { x: (pageWidth - itemWidth) / 2, y: (pageHeight - itemHeight) / 2 };
      case "bottom-left":
        return { x: margin, y: margin };
      case "bottom-right":
      default:
        return { x: pageWidth - itemWidth - margin, y: margin };
    }
  };

  const applyWatermark = async () => {
    if (!file) {
      setStatusMessage("Upload a PDF to add watermark.");
      setStatusType("error");
      return;
    }

    if (watermarkType === "image" && !watermarkImage) {
      setStatusMessage("Upload a watermark image to continue.");
      setStatusType("error");
      return;
    }

    resetStatus();
    setIsLoading(true);
    setStatusType("info");

    try {
      const pdfBytes = await file.arrayBuffer();
      const pdfDoc = await PDFDocument.load(pdfBytes);
      const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
      let imageEmbed = null;

      if (watermarkType === "image") {
        const imageBytes = await watermarkImage.arrayBuffer();
        if (watermarkImage.type === "image/png") {
          imageEmbed = await pdfDoc.embedPng(imageBytes);
        } else {
          imageEmbed = await pdfDoc.embedJpg(imageBytes);
        }
      }

      const alpha = Math.max(0.05, Math.min(1, opacity / 100));
      const scaleFactor = Math.max(0.1, Math.min(0.9, size / 100));

      pdfDoc.getPages().forEach((page) => {
        const pageWidth = page.getWidth();
        const pageHeight = page.getHeight();

        if (watermarkType === "text") {
          const fontSize = Math.max(14, Math.min(96, size));
          const textWidth = font.widthOfTextAtSize(watermarkText, fontSize);
          const textHeight = fontSize;
          const { x, y } = getPosition(pageWidth, pageHeight, textWidth, textHeight);

          page.drawText(watermarkText, {
            x,
            y,
            size: fontSize,
            font,
            color: rgb(0.18, 0.24, 0.54),
            opacity: alpha,
          });
        } else if (imageEmbed) {
          const { width: baseWidth, height: baseHeight } = imageEmbed.scale(1);
          const maxWidth = pageWidth * scaleFactor;
          const maxHeight = pageHeight * scaleFactor;
          let drawWidth = baseWidth;
          let drawHeight = baseHeight;
          const ratio = baseWidth / baseHeight;

          if (drawWidth > maxWidth) {
            drawWidth = maxWidth;
            drawHeight = drawWidth / ratio;
          }

          if (drawHeight > maxHeight) {
            drawHeight = maxHeight;
            drawWidth = drawHeight * ratio;
          }

          const { x, y } = getPosition(pageWidth, pageHeight, drawWidth, drawHeight);

          page.drawImage(imageEmbed, {
            x,
            y,
            width: drawWidth,
            height: drawHeight,
            opacity: alpha,
          });
        }
      });

      const updatedPdfBytes = await pdfDoc.save();
      const blob = new Blob([updatedPdfBytes], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "watermarked.pdf";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      setStatusMessage("PDF watermarked successfully! File downloaded.");
      setStatusType("success");
    } catch (err) {
      setStatusMessage(`Error: ${err.message}`);
      setStatusType("error");
    } finally {
      setIsLoading(false);
      setTimeout(() => setStatusMessage(""), 5000);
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
        PDF Watermark
      </h1>
      <p className="text-stone-600 dark:text-stone-400 text-sm mb-8 max-w-md mx-auto leading-relaxed">
        Add custom text or image watermarks to your PDF documents.
      </p>

      <div
        className={`w-full border-2 border-dashed rounded-2xl p-7 mb-6 cursor-pointer transition-all duration-200 flex flex-col items-center justify-center select-none ${
          isDragging
            ? "border-emerald-600 bg-emerald-50/70 dark:bg-emerald-950/20 scale-[1.01]"
            : "border-[#D6CFC3] dark:border-[#34312D] bg-[#F7F5F0]/75 dark:bg-[#141312] hover:border-emerald-600/70 dark:hover:border-emerald-500/70 hover:bg-[#F2EFE8]/80 dark:hover:bg-[#1D1B18]"
        }`}
        onDrop={onDrop}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onClick={() => inputRef.current?.click()}
      >
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf"
          className="hidden"
          onChange={(e) => handlePdfUpload(e.target.files)}
        />

        <div className="w-16 h-16 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/70 dark:border-emerald-800/50 text-emerald-700 dark:text-emerald-400 flex items-center justify-center mb-5 shadow-2xs">
          <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" strokeLinecap="round" strokeLinejoin="round" />
            <polyline points="14,2 14,8 20,8" strokeLinecap="round" strokeLinejoin="round" />
            <line x1="12" y1="18" x2="12" y2="12" strokeLinecap="round" />
            <line x1="9" y1="15" x2="15" y2="15" strokeLinecap="round" />
          </svg>
        </div>

        <span className="font-display text-lg sm:text-xl text-zinc-900 dark:text-[#F4F1EA] font-semibold mb-1.5">
          {isDragging ? "Drop your PDF here" : "Choose a PDF or drag & drop here"}
        </span>
        <span className="text-xs sm:text-sm text-stone-500 dark:text-stone-400">Click to browse or drop your PDF</span>
        <span className="mt-3 font-mono text-[11px] bg-[#EFEBE3] text-stone-600 dark:bg-[#22201D] dark:text-stone-400 rounded-md px-2.5 py-1 font-medium border border-[#E4DFD6] dark:border-[#2C2A27]">
          PDF only · Watermark supported
        </span>
      </div>

      {file && (
        <div className="w-full mb-6 flex flex-col gap-2">
          <div className="flex justify-between items-center mb-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
            <span>1 file selected</span>
            <button
              onClick={clearFile}
              className="text-xs text-rose-600 hover:text-rose-700 font-semibold transition-colors cursor-pointer"
            >
              Remove
            </button>
          </div>

          <div className="flex items-center gap-3 bg-[#F7F5F0] dark:bg-[#141312] border border-[#E4DFD6] dark:border-[#2C2A27] rounded-xl px-4 py-3">
            <span className="w-6 h-6 rounded-lg bg-emerald-700 text-white font-mono text-xs font-semibold flex items-center justify-center shrink-0">
              1
            </span>
            <svg className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" strokeLinecap="round" strokeLinejoin="round" />
              <polyline points="14,2 14,8 20,8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span className="flex-1 text-sm text-zinc-900 dark:text-[#F4F1EA] text-left truncate font-semibold" title={file.name}>
              {file.name}
            </span>
            <span className="font-mono text-xs text-stone-500 dark:text-stone-400 shrink-0">{(file.size / 1024).toFixed(1)} KB</span>
          </div>
        </div>
      )}

      <div className="w-full mb-8 bg-[#F7F5F0] dark:bg-[#141312] border border-[#E4DFD6] dark:border-[#2C2A27] rounded-2xl p-5 sm:p-6 text-left">
        <div className="flex flex-col gap-5">
          <div>
            <h2 className="font-mono text-[11px] font-semibold text-stone-500 dark:text-stone-400 uppercase tracking-wider mb-3">Watermark Type</h2>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  setWatermarkType("text");
                  resetStatus();
                }}
                className={`py-2.5 rounded-xl border text-sm font-semibold transition-all cursor-pointer ${
                  watermarkType === "text"
                    ? "border-emerald-600 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200"
                    : "border-[#E4DFD6] dark:border-[#2C2A27] bg-[#FCFBF8] dark:bg-[#191816] text-stone-600 dark:text-stone-400 hover:border-stone-400"
                }`}
              >
                Text
              </button>
              <button
                type="button"
                onClick={() => {
                  setWatermarkType("image");
                  resetStatus();
                }}
                className={`py-2.5 rounded-xl border text-sm font-semibold transition-all cursor-pointer ${
                  watermarkType === "image"
                    ? "border-emerald-600 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200"
                    : "border-[#E4DFD6] dark:border-[#2C2A27] bg-[#FCFBF8] dark:bg-[#191816] text-stone-600 dark:text-stone-400 hover:border-stone-400"
                }`}
              >
                Image
              </button>
            </div>
          </div>

          {watermarkType === "text" ? (
            <label className="flex flex-col gap-2 text-sm text-stone-700 dark:text-stone-300">
              <span className="font-mono text-[11px] font-semibold text-stone-500 dark:text-stone-400 uppercase tracking-wider">Watermark Text</span>
              <input
                type="text"
                value={watermarkText}
                onChange={(e) => setWatermarkText(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-[#FCFBF8] dark:bg-[#191816] border border-[#E4DFD6] dark:border-[#2C2A27] text-zinc-900 dark:text-[#F4F1EA] text-sm font-medium focus:outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15 transition-all"
                placeholder="Enter watermark text"
              />
            </label>
          ) : (
            <div className="flex flex-col gap-3 text-sm text-stone-700 dark:text-stone-300">
              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => imageInputRef.current?.click()}
                  className="inline-flex items-center justify-center rounded-xl border border-[#E4DFD6] dark:border-[#2C2A27] bg-[#FCFBF8] dark:bg-[#191816] px-4 py-2.5 text-xs font-semibold text-zinc-800 dark:text-stone-200 hover:border-emerald-600 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors cursor-pointer"
                >
                  Upload watermark image
                </button>
                {watermarkImage ? (
                  <button
                    type="button"
                    onClick={clearWatermarkImage}
                    className="text-xs text-rose-600 hover:text-rose-700 font-semibold cursor-pointer"
                  >
                    Remove
                  </button>
                ) : null}
              </div>
              <input
                ref={imageInputRef}
                type="file"
                accept="image/png,image/jpeg"
                className="hidden"
                onChange={handleWatermarkImageUpload}
              />
              {watermarkImage ? (
                <div className="rounded-xl border border-[#E4DFD6] dark:border-[#2C2A27] bg-[#FCFBF8] dark:bg-[#191816] px-4 py-2.5 text-xs text-zinc-800 dark:text-stone-200 font-medium truncate">
                  {watermarkImage.name}
                </div>
              ) : (
                <p className="text-xs text-stone-500 dark:text-stone-400">PNG or JPG logo file for watermark.</p>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-2 text-sm text-stone-700 dark:text-stone-300">
              <span className="font-mono text-[11px] font-semibold text-stone-500 dark:text-stone-400 uppercase tracking-wider">Position</span>
              <select
                value={position}
                onChange={(e) => setPosition(e.target.value)}
                className="w-full p-2.5 bg-[#FCFBF8] dark:bg-[#191816] border border-[#E4DFD6] dark:border-[#2C2A27] rounded-xl text-sm text-zinc-900 dark:text-[#F4F1EA] focus:outline-none focus:ring-2 focus:ring-emerald-600/15 focus:border-emerald-600 transition-all font-medium cursor-pointer"
              >
                {POSITION_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-2 text-sm text-stone-700 dark:text-stone-300">
              <span className="font-mono text-[11px] font-semibold text-stone-500 dark:text-stone-400 uppercase tracking-wider">Opacity</span>
              <div className="flex items-center gap-3 h-10">
                <input
                  type="range"
                  min={10}
                  max={100}
                  value={opacity}
                  onChange={(e) => setOpacity(Number(e.target.value))}
                  className="h-2 w-full bg-[#E4DFD6] dark:bg-[#2C2A27] rounded-lg appearance-none cursor-pointer accent-emerald-700 dark:accent-emerald-500"
                />
                <span className="min-w-[42px] font-mono text-xs font-semibold text-zinc-800 dark:text-stone-200">{opacity}%</span>
              </div>
            </label>
          </div>

          <label className="flex flex-col gap-2 text-sm text-stone-700 dark:text-stone-300">
            <span className="font-mono text-[11px] font-semibold text-stone-500 dark:text-stone-400 uppercase tracking-wider">Size</span>
            <div className="flex items-center gap-3">
              <input
                type="range"
                min={10}
                max={100}
                value={size}
                onChange={(e) => setSize(Number(e.target.value))}
                className="h-2 w-full bg-[#E4DFD6] dark:bg-[#2C2A27] rounded-lg appearance-none cursor-pointer accent-emerald-700 dark:accent-emerald-500"
              />
              <span className="min-w-[42px] font-mono text-xs font-semibold text-zinc-800 dark:text-stone-200">{size}%</span>
            </div>
            <p className="text-xs text-stone-500 dark:text-stone-400">Adjust the watermark size relative to page dimensions.</p>
          </label>
        </div>
      </div>

      <button
        onClick={applyWatermark}
        disabled={!file || isLoading}
        className="bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white py-3.5 px-7 rounded-xl cursor-pointer text-sm sm:text-base font-semibold transition-all duration-200 shadow-xs hover:enabled:-translate-y-0.5 disabled:bg-[#E7E2D8] dark:disabled:bg-[#262421] disabled:text-stone-400 dark:disabled:text-stone-500 disabled:cursor-not-allowed flex items-center justify-center gap-2 w-full max-w-72 mx-auto"
      >
        {isLoading ? (
          <>
            <span className="inline-block w-4 h-4 border-2 border-white/30 rounded-full border-t-white animate-spin"></span>
            Processing...
          </>
        ) : (
          "Apply Watermark"
        )}
      </button>

      {!file && (
        <p className="mt-3 font-mono text-xs text-amber-700 dark:text-amber-400 font-medium">Upload a PDF to add watermark.</p>
      )}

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
    </div>
  );
}

export default PDFWatermark;
