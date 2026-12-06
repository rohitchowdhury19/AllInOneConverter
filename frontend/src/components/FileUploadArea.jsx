import React from "react";
import { FileText, X, File, Image as ImageIcon } from "lucide-react";

const FileUploadArea = ({
  file,
  previewUrl,
  isDragging,
  fileInputRef,
  dropAreaRef,
  handleFileChange,
  handleClear,
  handleDragEnter,
  handleDragOver,
  handleDragLeave,
  handleDrop,
  handleAreaClick,
  accept = "*",
  inputId = "file-input",
  defaultIcon,
  defaultText,
  supportText,
}) => {
  const isPdf = file && file.type === "application/pdf";
  const isDocx =
    file &&
    (file.type ===
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
      file.name.endsWith(".docx"));

  const getFormatBadgeColor = () => {
    if (isPdf)
      return "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/30 dark:text-rose-300 dark:border-rose-800/60";
    if (isDocx)
      return "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/30 dark:text-amber-300 dark:border-amber-800/60";
    return "bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-300 dark:border-emerald-800/60";
  };

  const getFormatLabel = () => {
    if (isPdf) return "PDF Document";
    if (isDocx) return "Word Document";
    return "Image File";
  };

  return (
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
        accept={accept}
        onChange={handleFileChange}
        id={inputId}
        ref={fileInputRef}
        className="hidden"
      />

      <label
        htmlFor={inputId}
        className="flex flex-col items-center w-full text-stone-700 dark:text-stone-300 cursor-pointer font-medium"
      >
        {file ? (
          <div className="relative w-full flex flex-col items-center py-3">
            <div className="relative group max-w-full">
              {previewUrl ? (
                isPdf ? (
                  <embed
                    src={previewUrl}
                    type="application/pdf"
                    className="w-full h-96 rounded-xl shadow-md border border-[#E4DFD6] dark:border-[#2C2A27]"
                    style={{
                      maxHeight: "420px",
                      width: "100%",
                      minWidth: "300px",
                    }}
                  />
                ) : (
                  <div className="relative overflow-hidden rounded-xl shadow-md border border-[#E4DFD6] dark:border-[#2C2A27]">
                    <img
                      src={previewUrl}
                      alt="Preview"
                      className="max-h-80 w-auto rounded-xl object-contain transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                  </div>
                )
              ) : (
                <div className="flex flex-col items-center justify-center p-8 bg-[#FCFBF8] dark:bg-[#191816] rounded-xl border border-[#E4DFD6] dark:border-[#2C2A27] w-40 h-40 shadow-xs">
                  {isPdf ? (
                    <FileText className="w-14 h-14 text-rose-600 dark:text-rose-400" />
                  ) : isDocx ? (
                    <File className="w-14 h-14 text-amber-600 dark:text-amber-400" />
                  ) : (
                    <ImageIcon className="w-14 h-14 text-emerald-700 dark:text-emerald-400" />
                  )}
                </div>
              )}

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleClear(e);
                }}
                className="absolute -top-3 -right-3 bg-rose-600 text-white w-8 h-8 rounded-full flex items-center justify-center shadow-md hover:bg-rose-700 hover:scale-105 active:scale-95 transition-all cursor-pointer z-20 border-2 border-[#FCFBF8] dark:border-[#191816]"
                aria-label="Remove file"
              >
                <X className="w-4 h-4 stroke-[2.5]" />
              </button>
            </div>

            <div className="mt-5 flex flex-col items-center gap-2 max-w-full">
              <span
                className="text-zinc-900 dark:text-[#F4F1EA] font-semibold text-sm sm:text-base px-2 truncate max-w-xs sm:max-w-md"
                title={file.name}
              >
                {file.name}
              </span>
              <div className="flex items-center gap-2">
                <span
                  className={`font-mono text-[11px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-md border ${getFormatBadgeColor()}`}
                >
                  {getFormatLabel()}
                </span>
                <span className="font-mono text-[11px] bg-[#EFEBE3] dark:bg-[#22201D] text-stone-600 dark:text-stone-400 border border-[#E4DFD6] dark:border-[#2C2A27] px-2.5 py-0.5 rounded-md font-medium">
                  {(file.size / 1024).toFixed(1)} KB
                </span>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center py-5 text-center">
            <div className="w-16 h-16 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/70 dark:border-emerald-800/50 text-emerald-700 dark:text-emerald-400 flex items-center justify-center mb-5 shadow-2xs">
              {defaultIcon}
            </div>
            <span className="font-display text-lg sm:text-xl text-zinc-900 dark:text-[#F4F1EA] font-semibold mb-1.5">
              {defaultText}
            </span>
            <span className="text-xs sm:text-sm text-stone-500 dark:text-stone-400">
              {supportText}
            </span>
          </div>
        )}
      </label>
    </div>
  );
};

export default FileUploadArea;
