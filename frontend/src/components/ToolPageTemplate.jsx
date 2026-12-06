import React, { useState, useCallback, lazy, Suspense } from "react";
import { useFileUpload } from "../hooks/useFileUpload";

const FileUploadArea = lazy(() => import("./FileUploadArea"));

const ToolPageTemplate = ({
  title,
  description,
  accept = "*",
  validateFile,
  apiEndpoint,
  fileFieldName = "image",
  modifyFormData,
  onSubmit,
  onClear,
  submitButtonText = "Submit",
  loadingButtonText = "Processing...",
  onSuccessMessage,
  onSuccess,
  getDownloadFilename,
  extraFields,
  extraContent,
  showSubmitButton = true,
  maxWidthClass = "max-w-[640px]",
  defaultIcon,
  defaultText,
  supportText,
  inputId = "file-input",
}) => {
  const [statusType, setStatusType] = useState("info");

  const internalValidate = useCallback(
    async (selectedFile) => {
      if (validateFile) {
        return await validateFile(selectedFile);
      }
      return { isValid: true, message: `File selected: ${selectedFile.name}` };
    },
    [validateFile]
  );

  const {
    file,
    loading,
    setLoading,
    isDragging,
    statusMessage,
    setStatusMessage,
    previewUrl,
    fileInputRef,
    dropAreaRef,
    handleFileChange,
    handleClear,
    handleDragEnter,
    handleDragOver,
    handleDragLeave,
    handleDrop,
    handleAreaClick,
  } = useFileUpload(internalValidate);

  const handleClearAll = (e) => {
    handleClear(e);
    setStatusType("info");
    if (onClear) {
      onClear();
    }
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    if (!file) {
      setStatusMessage("Please select a file first");
      setStatusType("error");
      setTimeout(() => setStatusMessage(""), 3000);
      return;
    }

    setLoading(true);
    setStatusType("info");

    const formData = new FormData();
    formData.append(fileFieldName, file);

    if (modifyFormData) {
      modifyFormData(formData);
    }

    try {
      if (onSubmit) {
        await onSubmit({
          file,
          formData,
          setStatusMessage,
          setLoading,
          setStatusType,
          previewUrl,
        });
        return;
      }

      if (!apiEndpoint) {
        throw new Error("No API endpoint or custom onSubmit handler provided.");
      }

      const response = await fetch(
        `${import.meta.env.VITE_API_URL}${apiEndpoint}`,
        {
          method: "POST",
          body: formData,
        }
      );

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;

        const downloadName = getDownloadFilename
          ? getDownloadFilename(file.name)
          : file.name;
        a.download = downloadName;

        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);

        if (onSuccess) {
          const customMessage = onSuccess(blob, file.name);
          setStatusMessage(
            customMessage || onSuccessMessage || "Success! File downloaded."
          );
        } else {
          setStatusMessage(onSuccessMessage || "Success! File downloaded.");
        }
        setStatusType("success");
      } else {
        const errorData = await response.json().catch(() => ({}));
        setStatusMessage(`Error: ${errorData.error || "Operation failed"}`);
        setStatusType("error");
      }
    } catch (error) {
      setStatusMessage(`Error: ${error.message || "Failed to process file"}`);
      setStatusType("error");
    } finally {
      setLoading(false);
      setTimeout(() => {
        setStatusMessage("");
      }, 5000);
    }
  };

  const context = {
    file,
    loading,
    setLoading,
    statusMessage,
    setStatusMessage,
    statusType,
    setStatusType,
    handleClear: handleClearAll,
    handleSubmit,
    previewUrl,
  };

  return (
    <div
      className={`w-full ${maxWidthClass} mx-auto p-6 sm:p-10 text-center flex flex-col justify-center items-center bg-[#FCFBF8] dark:bg-[#191816] border border-[#E4DFD6] dark:border-[#2C2A27] rounded-2xl shadow-[0_12px_36px_rgba(24,24,27,0.05)] dark:shadow-[0_12px_36px_rgba(0,0,0,0.35)] overflow-hidden`}
    >
      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F2EFE8] dark:bg-[#22201D] border border-[#E4DFD6] dark:border-[#2C2A27] mb-4">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400" />
        <span className="font-mono text-[10px] uppercase tracking-[0.14em] font-semibold text-stone-600 dark:text-stone-400">
          Studio Workspace
        </span>
      </div>

      <h1 className="font-display mb-2.5 text-zinc-900 dark:text-[#F4F1EA] text-3xl sm:text-4xl font-semibold tracking-tight leading-tight">
        {title}
      </h1>
      {description && (
        <p className="text-stone-600 dark:text-stone-400 text-sm mb-8 max-w-md mx-auto leading-relaxed">
          {description}
        </p>
      )}

      <form onSubmit={handleSubmit} className="w-full flex flex-col items-center">
        <Suspense
          fallback={
            <div className="h-56 flex items-center justify-center font-mono text-xs text-stone-400">
              Loading dropzone...
            </div>
          }
        >
          <FileUploadArea
            file={file}
            previewUrl={previewUrl}
            isDragging={isDragging}
            fileInputRef={fileInputRef}
            dropAreaRef={dropAreaRef}
            handleFileChange={handleFileChange}
            handleClear={handleClearAll}
            handleDragEnter={handleDragEnter}
            handleDragOver={handleDragOver}
            handleDragLeave={handleDragLeave}
            handleDrop={handleDrop}
            handleAreaClick={handleAreaClick}
            accept={accept}
            inputId={inputId}
            defaultIcon={defaultIcon}
            defaultText={defaultText}
            supportText={supportText}
          />
        </Suspense>

        {extraFields &&
          (typeof extraFields === "function"
            ? extraFields(context)
            : extraFields)}

        {showSubmitButton && (
          <button
            type="submit"
            disabled={!file || loading}
            className="bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white py-3.5 px-7 rounded-xl cursor-pointer text-sm sm:text-base font-semibold transition-all duration-200 shadow-xs w-full max-w-72 mx-auto hover:enabled:-translate-y-0.5 disabled:bg-[#E7E2D8] dark:disabled:bg-[#262421] disabled:text-stone-400 dark:disabled:text-stone-500 disabled:cursor-not-allowed disabled:shadow-none"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="inline-block w-4 h-4 border-2 border-white/30 rounded-full border-t-white animate-spin" />
                {loadingButtonText}
              </span>
            ) : (
              submitButtonText
            )}
          </button>
        )}

        {statusMessage && (
          <div
            className={`mt-7 w-full max-w-md p-3.5 rounded-xl flex items-center gap-3 border text-left ${
              statusType === "success"
                ? "bg-emerald-50/90 border-emerald-200 text-emerald-900 dark:bg-emerald-950/30 dark:border-emerald-800/60 dark:text-emerald-300"
                : statusType === "error"
                ? "bg-rose-50/90 border-rose-200 text-rose-900 dark:bg-rose-950/30 dark:border-rose-800/60 dark:text-rose-300"
                : "bg-amber-50/90 border-amber-200 text-amber-900 dark:bg-amber-950/30 dark:border-amber-800/60 dark:text-amber-300"
            }`}
          >
            <div
              className={`p-1.5 rounded-lg shrink-0 ${
                statusType === "success"
                  ? "bg-emerald-600 text-white"
                  : statusType === "error"
                  ? "bg-rose-600 text-white"
                  : "bg-amber-600 text-white"
              }`}
            >
              {statusType === "success" ? (
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              ) : statusType === "error" ? (
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="8" x2="12" y2="12" />
                  <line x1="12" y1="16" x2="12.01" y2="16" />
                </svg>
              ) : (
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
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

      {extraContent &&
        (typeof extraContent === "function"
          ? extraContent(context)
          : extraContent)}
    </div>
  );
};

export default ToolPageTemplate;
