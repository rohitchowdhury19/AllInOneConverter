import { useCallback, useEffect, useRef, useState } from "react";
import { createWorker } from "tesseract.js";
import { FileText } from "lucide-react";
import ToolPageTemplate from "../components/ToolPageTemplate";

function ImageOCR() {
  const [extractedText, setExtractedText] = useState("");
  const [ocrProgress, setOcrProgress] = useState(0);
  const [ocrStatus, setOcrStatus] = useState("");
  const workerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (workerRef.current && typeof workerRef.current.terminate === "function") {
        workerRef.current.terminate();
      }
      workerRef.current = null;
    };
  }, []);

  const validateFile = useCallback((selectedFile) => {
    if (selectedFile && selectedFile.type.startsWith("image/")) {
      return {
        isValid: true,
        message: `File "${selectedFile.name}" selected (${(
          selectedFile.size / 1024
        ).toFixed(1)} KB)`,
      };
    }

    return {
      isValid: false,
      message: "Error: Please select an image file (PNG, JPG, JPEG, WEBP, etc.)",
    };
  }, []);

  const resetText = useCallback(() => {
    setExtractedText("");
    setOcrProgress(0);
    setOcrStatus("");
  }, []);

  const handleOcrSubmit = async ({ file, setLoading, setStatusMessage, setStatusType }) => {
    if (!file) {
      setStatusMessage("Please select an image first.");
      setStatusType("error");
      return;
    }

    setStatusMessage("Preparing OCR process...");
    setStatusType("info");
    setOcrStatus("Starting OCR engine...");
    setOcrProgress(0);
    setLoading(true);

    const worker = await createWorker({
      logger: (message) => {
        if (message && message.status) {
          if (message.status === "recognizing text") {
            setOcrStatus("Recognizing text...");
            setOcrProgress(message.progress || 0);
          } else if (message.status === "loading tesseract core") {
            setOcrStatus("Loading OCR core...");
          } else if (message.status === "initializing tesseract") {
            setOcrStatus("Initializing OCR engine...");
          } else if (message.status === "loading language traineddata") {
            setOcrStatus("Loading language data...");
          } else if (message.status === "loaded language model") {
            setOcrStatus("Language loaded...");
          }
        }
      },
    });

    workerRef.current = worker;

    try {
      await worker.load();
      await worker.loadLanguage("eng");
      await worker.initialize("eng");

      const { data } = await worker.recognize(file);
      const text = data?.text?.trim() ?? "";
      setExtractedText(text);
      setStatusType("success");
      setStatusMessage(
        text
          ? "Text extracted successfully. Edit, copy, or download the result."
          : "No readable text was found in the image."
      );
    } catch (error) {
      setExtractedText("");
      setStatusType("error");
      setStatusMessage(
        `OCR failed: ${error?.message || "Please try another image."}`,
      );
    } finally {
      if (workerRef.current && typeof workerRef.current.terminate === "function") {
        await workerRef.current.terminate();
      }
      workerRef.current = null;
      setLoading(false);
      setOcrStatus("");
      setOcrProgress(1);
      setTimeout(() => setStatusMessage(""), 5000);
    }
  };

  const handleCopyText = async (setStatusMessage, setStatusType) => {
    if (!extractedText) {
      setStatusMessage("Nothing to copy yet.");
      setStatusType("error");
      setTimeout(() => setStatusMessage(""), 3000);
      return;
    }

    try {
      await navigator.clipboard.writeText(extractedText);
      setStatusMessage("Text copied to clipboard.");
      setStatusType("success");
    } catch {
      setStatusMessage(
        "Unable to copy text. Use your browser's copy command instead.",
      );
      setStatusType("error");
    } finally {
      setTimeout(() => setStatusMessage(""), 3000);
    }
  };

  const handleDownloadText = (file) => {
    if (!extractedText) {
      return;
    }

    const content = extractedText;
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = file
      ? `${file.name.replace(/\.[^.]+$/, "") || "ocr-result"}.txt`
      : "ocr-result.txt";
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
  };

  const extraContent = ({ file, loading, setStatusMessage, setStatusType }) => (
    <div className="w-full text-left mt-8">
      <div className="mb-6 rounded-2xl border border-[#E4DFD6] dark:border-[#2C2A27] bg-[#F7F5F0] dark:bg-[#141312] p-5">
        <div className="mb-2.5 flex items-center gap-3 text-sm font-semibold text-zinc-900 dark:text-[#F4F1EA]">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/70 dark:border-emerald-800/50 text-emerald-700 dark:text-emerald-400">
            <FileText className="h-4.5 w-4.5" />
          </span>
          <span>Browser-based OCR — your image never leaves your device.</span>
        </div>
        <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-400">
          Upload a PNG or JPG, then extract editable text directly on the client. No server-side OCR.
        </p>
      </div>

      <div className="mb-3 text-sm text-stone-600 dark:text-stone-400">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <span className="font-mono text-xs uppercase tracking-wider font-semibold text-stone-600 dark:text-stone-400">Extracted Text</span>
          {loading && (
            <span className="font-mono text-xs text-emerald-700 dark:text-emerald-400">{ocrStatus || "Processing..."}</span>
          )}
        </div>
      </div>

      <div className="mb-4 rounded-2xl border border-[#E4DFD6] dark:border-[#2C2A27] bg-[#F7F5F0] dark:bg-[#141312] p-3">
        <textarea
          value={extractedText}
          onChange={(event) => setExtractedText(event.target.value)}
          placeholder="OCR output will appear here after processing..."
          disabled={loading}
          className="min-h-[240px] w-full resize-none rounded-xl border border-[#E4DFD6] dark:border-[#2C2A27] bg-[#FCFBF8] dark:bg-[#191816] p-4 text-sm text-zinc-900 dark:text-[#F4F1EA] outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15 disabled:opacity-60"
        />
      </div>

      {(loading || ocrProgress > 0) && (
        <div className="mb-6">
          <div className="mb-2 flex items-center justify-between font-mono text-xs text-stone-600 dark:text-stone-400">
            <span>OCR Progress</span>
            <span>{Math.round(ocrProgress * 100)}%</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-[#E4DFD6] dark:bg-[#2C2A27]">
            <div
              className="h-full rounded-full bg-emerald-700 dark:bg-emerald-500 transition-all duration-300"
              style={{ width: `${Math.round(ocrProgress * 100)}%` }}
            />
          </div>
        </div>
      )}

      <div className="grid gap-3 sm:auto-cols-fr sm:grid-flow-col">
        <button
          type="button"
          onClick={() => handleCopyText(setStatusMessage, setStatusType)}
          disabled={!extractedText || loading}
          className="inline-flex items-center justify-center rounded-xl bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 px-5 py-3 text-sm font-semibold text-white transition cursor-pointer disabled:cursor-not-allowed disabled:bg-[#E7E2D8] dark:disabled:bg-[#262421] disabled:text-stone-400 dark:disabled:text-stone-500"
        >
          Copy Text
        </button>
        <button
          type="button"
          onClick={() => handleDownloadText(file)}
          disabled={!extractedText}
          className="inline-flex items-center justify-center rounded-xl border border-[#E4DFD6] dark:border-[#2C2A27] bg-[#FCFBF8] dark:bg-[#191816] px-5 py-3 text-sm font-semibold text-zinc-800 dark:text-stone-200 transition hover:bg-[#F2EFE8] dark:hover:bg-[#22201D] cursor-pointer disabled:cursor-not-allowed disabled:opacity-45"
        >
          Download TXT
        </button>
      </div>
    </div>
  );

  return (
    <ToolPageTemplate
      title="Image OCR"
      description="Extract editable text from PNG or JPG images directly in your browser. No uploads, no server-side OCR."
      accept="image/png,image/jpeg"
      validateFile={validateFile}
      onSubmit={handleOcrSubmit}
      onClear={resetText}
      submitButtonText="Extract Text"
      loadingButtonText="Recognizing..."
      showSubmitButton
      maxWidthClass="max-w-[840px]"
      defaultIcon={<FileText />}
      defaultText="Drop your image here or click to select a file"
      supportText="Supports PNG and JPG. OCR runs entirely in your browser." 
      inputId="image-ocr-input"
      extraContent={extraContent}
    />
  );
}

export default ImageOCR;
