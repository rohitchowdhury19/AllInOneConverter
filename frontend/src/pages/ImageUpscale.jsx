import { useCallback, useState } from "react";
import ToolPageTemplate from "../components/ToolPageTemplate";

function ImageUpscale() {
  const [scaleFactor, setScaleFactor] = useState(2);

  const validateFile = useCallback((selectedFile) => {
    if (selectedFile && selectedFile.type.startsWith("image/")) {
      return { isValid: true, message: `Image selected: ${selectedFile.name}` };
    }
    return { isValid: false, message: "Please select an image file" };
  }, []);

  const modifyFormData = (formData) => {
    formData.append("scale", scaleFactor);
  };

  const extraFields = ({ file }) => {
    if (!file) return null;
    return (
      <div className="w-full mt-2 text-left mb-6 p-5 rounded-2xl bg-[#F7F5F0] dark:bg-[#141312] border border-[#E4DFD6] dark:border-[#2C2A27]">
        <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400 mb-3">
          Upscale Factor
        </label>
        <div className="flex gap-3">
          {[2, 3, 4].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setScaleFactor(s)}
              className={`flex-1 py-2.5 rounded-xl border text-sm font-semibold transition-all cursor-pointer ${
                scaleFactor === s
                  ? "bg-emerald-700 dark:bg-emerald-600 text-white border-emerald-700 dark:border-emerald-600"
                  : "bg-[#FCFBF8] dark:bg-[#191816] text-stone-700 dark:text-stone-300 border-[#E4DFD6] dark:border-[#2C2A27] hover:border-emerald-600"
              }`}
            >
              {s}x
            </button>
          ))}
        </div>
      </div>
    );
  };

  return (
    <ToolPageTemplate
      title="AI Image Upscaler"
      description="Increase image resolution while maintaining quality."
      accept="image/*"
      validateFile={validateFile}
      apiEndpoint="/upscale"
      fileFieldName="image"
      modifyFormData={modifyFormData}
      getDownloadFilename={(fileName) => {
        const originalName = fileName.split(".")[0];
        return `${originalName}_${scaleFactor}x.png`;
      }}
      submitButtonText="Upscale Image"
      loadingButtonText="Upscaling..."
      onSuccessMessage="Image upscaled successfully!"
      extraFields={extraFields}
      maxWidthClass="max-w-[600px]"
      defaultIcon={
        <svg
          width="64"
          height="64"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M3 3v18h18"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M7 14l4-4 4 4 6-6"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      }
      defaultText="Choose image file or drag & drop here"
      supportText="Supports PNG, JPG, JPEG, and more"
      inputId="upscale-input"
    />
  );
}

export default ImageUpscale;
