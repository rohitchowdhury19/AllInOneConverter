import { useCallback, useState } from "react";
import ToolPageTemplate from "../components/ToolPageTemplate";
import { Expand, Image as ImageIcon } from "lucide-react";

function ImageResize() {
  const [dimensions, setDimensions] = useState({ width: "1280", height: "720" });
  const [unit, setUnit] = useState("px");
  const [maintainAspectRatio, setMaintainAspectRatio] = useState(false);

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

  const presets = [
    { name: "Small", width: 640, height: 480 },
    { name: "Medium", width: 1280, height: 720 },
    { name: "Large", width: 1920, height: 1080 },
    { name: "Square", width: 1080, height: 1080 },
  ];

  const handleDimensionChange = (field, value) => {
    setDimensions((prev) => ({ ...prev, [field]: value }));
  };

  const applyPreset = (width, height) => {
    setUnit("px");
    setDimensions({ width: String(width), height: String(height) });
  };

  const modifyFormData = (formData) => {
    formData.append("width", dimensions.width);
    formData.append("height", dimensions.height);
    formData.append("unit", unit);
    formData.append("maintainAspectRatio", String(maintainAspectRatio));
  };

 
const getValidationError = (dimensions, maintainAspectRatio, unit) => {
  const width = Number(dimensions.width);
  const height = Number(dimensions.height);

 
  if (!String(dimensions.width).trim()) return `Please enter a width in ${unit}.`;
  if (width <= 0) return `Width must be greater than 0 ${unit}.`;


  if (!maintainAspectRatio) {
    if (!String(dimensions.height).trim()) return `Please enter a height in ${unit}.`;
    if (height <= 0) return `Height must be greater than 0 ${unit}.`;
  }

  return null; 
};


const handleBeforeSubmit = (setStatusMessage, setStatusType) => {
  const errorMessage = getValidationError(dimensions, maintainAspectRatio, unit);

  if (errorMessage) {
    setStatusMessage(errorMessage);
    setStatusType("error");
    
   
    setTimeout(() => setStatusMessage(""), 3000);
    
    return false;
  }

  return true;
};

  const extraFields = ({ file }) => {
    if (!file) return null;
    return (
      <div className="w-full max-w-[520px] mb-8 p-5 sm:p-6 bg-[#F7F5F0] dark:bg-[#141312] border border-[#E4DFD6] dark:border-[#2C2A27] rounded-2xl text-left">
        <div className="flex items-center gap-2 mb-4 text-sm font-semibold text-zinc-900 dark:text-[#F4F1EA]">
          <ImageIcon className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
          Resize Presets
        </div>

        <div className="grid grid-cols-2 gap-3 mb-6 sm:grid-cols-4">
          {presets.map((preset) => {
            const isActive =
              dimensions.width === String(preset.width) &&
              dimensions.height === String(preset.height) &&
              unit === "px";

            return (
              <button
                key={preset.name}
                type="button"
                onClick={() => applyPreset(preset.width, preset.height)}
                className={`flex flex-col items-center gap-1 p-3 rounded-xl text-xs font-semibold transition-all border cursor-pointer ${
                  isActive
                    ? "bg-emerald-50/70 border-emerald-600 text-emerald-800 dark:bg-emerald-950/30 dark:border-emerald-500 dark:text-emerald-300"
                    : "bg-[#FCFBF8] dark:bg-[#191816] border-[#E4DFD6] dark:border-[#2C2A27] text-stone-600 dark:text-stone-400 hover:border-emerald-600/60 hover:text-emerald-700 dark:hover:text-emerald-400"
                }`}
              >
                <span>{preset.name}</span>
                <span className="font-mono text-[10px] opacity-80">{preset.width} x {preset.height}</span>
              </button>
            );
          })}
        </div>

        <div className="mb-5">
          <label className="block font-mono text-[11px] font-semibold text-stone-500 dark:text-stone-400 uppercase tracking-wider mb-2">
            Resize Unit
          </label>
          <select
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
            className="w-full rounded-xl bg-[#FCFBF8] dark:bg-[#191816] border border-[#E4DFD6] dark:border-[#2C2A27] px-4 py-2.5 text-zinc-900 dark:text-[#F4F1EA] text-sm outline-none transition-all focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15 cursor-pointer font-medium"
          >
            <option value="px">Pixels (px)</option>
            <option value="mm">Millimeters (mm)</option>
            <option value="cm">Centimeters (cm)</option>
          </select>
        </div>

        <label className="flex items-center gap-3 mb-5 rounded-xl border border-[#E4DFD6] dark:border-[#2C2A27] bg-[#FCFBF8] dark:bg-[#191816] px-4 py-3 cursor-pointer hover:border-emerald-600/60 transition-colors">
          <input
            type="checkbox"
            checked={maintainAspectRatio}
            onChange={(e) => setMaintainAspectRatio(e.target.checked)}
            className="h-4 w-4 rounded border-[#D6CFC3] dark:border-[#34312D] accent-emerald-700 dark:accent-emerald-500"
          />
          <div>
            <span className="block text-sm font-semibold text-zinc-900 dark:text-[#F4F1EA]">
              Keep aspect ratio
            </span>
            <span className="block text-xs text-stone-500 dark:text-stone-400">
              Height will be auto-calculated from the width in {unit}.
            </span>
          </div>
        </label>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="text-left">
            <span className="block font-mono text-[11px] font-semibold text-stone-500 dark:text-stone-400 uppercase tracking-wider mb-2">
              Width ({unit})
            </span>
            <input
              type="number"
              value={dimensions.width}
              onChange={(e) => handleDimensionChange("width", e.target.value)}
              className="w-full rounded-xl bg-[#FCFBF8] dark:bg-[#191816] border border-[#E4DFD6] dark:border-[#2C2A27] px-4 py-2.5 text-zinc-900 dark:text-[#F4F1EA] text-sm outline-none transition-all focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15 font-medium"
            />
          </label>

          {!maintainAspectRatio && (
            <label className="text-left">
              <span className="block font-mono text-[11px] font-semibold text-stone-500 dark:text-stone-400 uppercase tracking-wider mb-2">
                Height ({unit})
              </span>
              <input
                type="number"
                value={dimensions.height}
                onChange={(e) =>
                  handleDimensionChange("height", e.target.value)
                }
                className="w-full rounded-xl bg-[#FCFBF8] dark:bg-[#191816] border border-[#E4DFD6] dark:border-[#2C2A27] px-4 py-2.5 text-zinc-900 dark:text-[#F4F1EA] text-sm outline-none transition-all focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15 font-medium"
              />
            </label>
          )}
        </div>
      </div>
    );
  };

  return (
    <ToolPageTemplate
      title="Image Resize"
      accept="image/*"
      validateFile={validateFile}
      apiEndpoint="/resizeImage"
      fileFieldName="image"
      modifyFormData={modifyFormData}
      onSubmit={async (context) => {
        const { file, formData, setStatusMessage, setLoading, setStatusType } = context;
        if (!handleBeforeSubmit(setStatusMessage, setStatusType)) {
          setLoading(false);
          return;
        }

        try {
          const response = await fetch(`${import.meta.env.VITE_API_URL}/resizeImage`, {
            method: "POST",
            body: formData,
          });

          if (response.ok) {
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement("a");
            const extension = file.name.includes(".")
              ? file.name.slice(file.name.lastIndexOf("."))
              : ".png";
            const baseName = file.name.includes(".")
              ? file.name.replace(/\.[^.]+$/, "")
              : file.name;

            a.href = url;
            a.download = `${baseName}_resized${extension}`;

            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            window.URL.revokeObjectURL(url);

            setStatusMessage(
              maintainAspectRatio
                ? `Success! Image resized using width ${dimensions.width} ${unit} with aspect ratio preserved.`
                : `Success! Image resized to ${dimensions.width} x ${dimensions.height} ${unit}.`,
            );
            setStatusType("success");
          } else {
            const error = await response.json();
            setStatusMessage(`Error: ${error.error || "Resize failed"}`);
            setStatusType("error");
          }
        } catch (error) {
          setStatusMessage(`Error: ${error.message || "Failed to resize image"}`);
          setStatusType("error");
        } finally {
          setLoading(false);
          setTimeout(() => setStatusMessage(""), 5000);
        }
      }}
      submitButtonText={`Resize Image (${unit})`}
      loadingButtonText="Resizing..."
      extraFields={extraFields}
      maxWidthClass="max-w-[700px]"
      defaultIcon={<Expand className="w-16 h-16" />}
      defaultText="Upload image for resizing"
      supportText="Choose a preset or enter custom dimensions and unit"
      inputId="resize-input"
    />
  );
}

export default ImageResize;
