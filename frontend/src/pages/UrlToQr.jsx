import React, { useState, useEffect, useRef } from "react";
import QRCodeStyling from "qr-code-styling";
import { Link as LinkIcon, Download, QrCode, Upload, Palette, Shapes, Type, Layout } from "lucide-react";

const UrlToQr = () => {
  const [url, setUrl] = useState("");
  const [size, setSize] = useState(300);
  const [error, setError] = useState("");
  const [dotsType, setDotsType] = useState("rounded");
  const [cornersType, setCornersType] = useState("extra-rounded");
  const [dotsColor, setDotsColor] = useState("#2563eb");
  const [dotsColorSecondary, setDotsColorSecondary] = useState("#4f46e5");
  const [isGradient, setIsGradient] = useState(true);
  const [margin, setMargin] = useState(10);
  const [logo, setLogo] = useState(null);
  const [preset, setPreset] = useState("Modern");
  const [downloadExt, setDownloadExt] = useState("png");

  const qrRef = useRef(null);
  const qrCode = useRef(
    new QRCodeStyling({
      width: 300,
      height: 300,
      type: "canvas",
      margin: 10,
      data: "https://example.com",
      dotsOptions: {
        color: "#2563eb",
        type: "rounded",
      },
      backgroundOptions: {
        color: "white",
      },
      imageOptions: {
        crossOrigin: "anonymous",
        margin: 10,
      },
    })
  );

  useEffect(() => {
    if (qrRef.current) {
      qrRef.current.innerHTML = "";
      qrCode.current.append(qrRef.current);
    }
  }, []);

  useEffect(() => {
    if (!qrCode.current) return;

    qrCode.current.update({
      data: url || "https://example.com",
      width: size,
      height: size,
      margin: margin,
      image: logo,
      backgroundOptions: {
        color: "transparent",
      },
      dotsOptions: {
        color: dotsColor,
        type: dotsType,
        gradient: isGradient
          ? {
              type: "linear",
              rotation: 0,
              colorStops: [
                { offset: 0, color: dotsColor },
                { offset: 1, color: dotsColorSecondary },
              ],
            }
          : null,
      },
      cornersSquareOptions: {
        type: cornersType,
        color: dotsColor,
      },
      cornersDotOptions: {
        type: cornersType === "extra-rounded" ? "dot" : cornersType === "square" ? "square" : "dot",
        color: dotsColor,
      },
    });
  }, [url, size, dotsType, cornersType, dotsColor, dotsColorSecondary, isGradient, logo, margin]);

  const presets = {
    Classic: {
      dotsType: "square",
      cornersType: "square",
      dotsColor: "#000000",
      isGradient: false,
    },
    Modern: {
      dotsType: "rounded",
      cornersType: "extra-rounded",
      dotsColor: "#2563eb",
      dotsColorSecondary: "#4f46e5",
      isGradient: true,
    },
    Circle: {
      dotsType: "dots",
      cornersType: "dot",
      dotsColor: "#1a1a2e",
      isGradient: false,
      margin: 20,
    },
    Heart: {
      dotsType: "extra-rounded",
      cornersType: "dot",
      dotsColor: "#ff006e",
      dotsColorSecondary: "#ff5d8f",
      isGradient: true,
    },
    Instagram: {
      dotsType: "rounded",
      cornersType: "extra-rounded",
      dotsColor: "#833ab4",
      dotsColorSecondary: "#fd1d1d",
      isGradient: true,
    },
    Neon: {
      dotsType: "classy",
      cornersType: "extra-rounded",
      dotsColor: "#00f5d4",
      dotsColorSecondary: "#00bbf9",
      isGradient: true,
    },
    Business: {
      dotsType: "classy-rounded",
      cornersType: "square",
      dotsColor: "#2b2d42",
      dotsColorSecondary: "#8d99ae",
      isGradient: true,
    },
  };

  const handlePresetChange = (name) => {
    setPreset(name);
    const p = presets[name];
    setDotsType(p.dotsType);
    setCornersType(p.cornersType);
    setDotsColor(p.dotsColor);
    if (p.dotsColorSecondary) setDotsColorSecondary(p.dotsColorSecondary);
    setIsGradient(p.isGradient);
    setMargin(p.margin !== undefined ? p.margin : 10);
  };

  const validateUrl = (value) => {
    try {
      new URL(value);
      return true;
    } catch {
      return false;
    }
  };

  const handleDownload = (ext) => {
    qrCode.current.download({
      name: "qr-code",
      extension: ext || downloadExt,
    });
  };

  const handleInputChange = (e) => {
    const value = e.target.value;
    setUrl(value);

    if (value === "") {
      setError("");
      return;
    }

    setError(validateUrl(value) ? "" : "Please enter a valid URL.");
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setLogo(event.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="w-full max-w-[1000px] mx-auto p-6 md:p-10 text-center flex flex-col items-center bg-[#FCFBF8] dark:bg-[#191816] border border-[#E4DFD6] dark:border-[#2C2A27] rounded-2xl shadow-[0_12px_36px_rgba(24,24,27,0.05)] overflow-hidden">
      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F2EFE8] dark:bg-[#22201D] border border-[#E4DFD6] dark:border-[#2C2A27] mb-4">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400" />
        <span className="font-mono text-[10px] uppercase tracking-[0.14em] font-semibold text-stone-600 dark:text-stone-400">
          Studio Workspace
        </span>
      </div>

      <h1 className="font-display mb-2.5 text-zinc-900 dark:text-[#F4F1EA] text-3xl sm:text-4xl font-semibold tracking-tight leading-tight">
        URL to QR Code
      </h1>

      <p className="text-stone-600 dark:text-stone-400 text-sm mb-8 max-w-md mx-auto leading-relaxed">
        Convert website URLs into QR codes instantly. Generate, preview, customize size, and download.
      </p>

      <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        <div className="space-y-5">
          <div className="w-full bg-[#F7F5F0] dark:bg-[#141312] border border-[#E4DFD6] dark:border-[#2C2A27] rounded-2xl p-5 text-left">
            <label className="flex items-center gap-2 font-mono text-[11px] font-semibold text-stone-500 dark:text-stone-400 uppercase tracking-wider mb-3">
              <LinkIcon size={15} />
              Website URL
            </label>

            <input
              type="url"
              value={url}
              onChange={handleInputChange}
              placeholder="https://example.com"
              className="w-full px-4 py-2.5 rounded-xl bg-[#FCFBF8] dark:bg-[#191816] border border-[#E4DFD6] dark:border-[#2C2A27] text-zinc-900 dark:text-[#F4F1EA] text-sm font-medium focus:outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15 transition-all"
            />

            {error && <p className="text-rose-600 text-xs font-medium mt-2">{error}</p>}
          </div>

          <div className="w-full bg-[#F7F5F0] dark:bg-[#141312] border border-[#E4DFD6] dark:border-[#2C2A27] rounded-2xl p-5 text-left">
            <div className="flex items-center gap-2 font-mono text-[11px] font-semibold text-stone-500 dark:text-stone-400 uppercase tracking-wider mb-3.5">
              <Shapes size={15} />
              Style Presets
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-3 gap-2">
              {Object.keys(presets).map((name) => (
                <button
                  key={name}
                  onClick={() => handlePresetChange(name)}
                  className={`py-2 px-3 rounded-lg text-[11px] font-semibold transition-all uppercase tracking-tight cursor-pointer ${
                    preset === name
                      ? "bg-emerald-700 dark:bg-emerald-600 text-white shadow-xs"
                      : "bg-[#FCFBF8] dark:bg-[#191816] text-stone-600 dark:text-stone-400 border border-[#E4DFD6] dark:border-[#2C2A27] hover:border-emerald-600 hover:text-emerald-700 dark:hover:text-emerald-400"
                  }`}
                >
                  {name}
                </button>
              ))}
            </div>
          </div>

          <div className="w-full bg-[#F7F5F0] dark:bg-[#141312] border border-[#E4DFD6] dark:border-[#2C2A27] rounded-2xl p-5 text-left">
            <div className="flex items-center gap-2 font-mono text-[11px] font-semibold text-stone-500 dark:text-stone-400 uppercase tracking-wider mb-4">
              <Palette size={15} />
              Appearance
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="font-mono text-[10px] font-semibold text-stone-500 dark:text-stone-400 uppercase">Dots Style</label>
                <select
                  value={dotsType}
                  onChange={(e) => setDotsType(e.target.value)}
                  className="w-full p-2.5 bg-[#FCFBF8] dark:bg-[#191816] border border-[#E4DFD6] dark:border-[#2C2A27] rounded-xl text-sm text-zinc-900 dark:text-[#F4F1EA] focus:outline-none focus:ring-2 focus:ring-emerald-600/15 focus:border-emerald-600 transition-all font-medium cursor-pointer"
                >
                  {["square", "rounded", "dots", "classy", "classy-rounded", "extra-rounded"].map((t) => (
                    <option key={t} value={t}>{t.replace("-", " ")}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="font-mono text-[10px] font-semibold text-stone-500 dark:text-stone-400 uppercase">Corners Style</label>
                <select
                  value={cornersType}
                  onChange={(e) => setCornersType(e.target.value)}
                  className="w-full p-2.5 bg-[#FCFBF8] dark:bg-[#191816] border border-[#E4DFD6] dark:border-[#2C2A27] rounded-xl text-sm text-zinc-900 dark:text-[#F4F1EA] focus:outline-none focus:ring-2 focus:ring-emerald-600/15 focus:border-emerald-600 transition-all font-medium cursor-pointer"
                >
                  {["square", "dot", "extra-rounded"].map((t) => (
                    <option key={t} value={t}>{t.replace("-", " ")}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="font-mono text-[10px] font-semibold text-stone-500 dark:text-stone-400 uppercase">Primary Color</label>
                <div className="flex items-center gap-3 p-1.5 border border-[#E4DFD6] dark:border-[#2C2A27] rounded-xl bg-[#FCFBF8] dark:bg-[#191816]">
                  <input
                    type="color"
                    value={dotsColor}
                    onChange={(e) => setDotsColor(e.target.value)}
                    className="w-8 h-8 p-0 border-0 rounded-md cursor-pointer overflow-hidden bg-transparent"
                  />
                  <span className="text-xs font-mono font-medium text-stone-700 dark:text-stone-300">{dotsColor.toUpperCase()}</span>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <label className="font-mono text-[10px] font-semibold text-stone-500 dark:text-stone-400 uppercase">Gradient</label>
                  <input
                    type="checkbox"
                    checked={isGradient}
                    onChange={(e) => setIsGradient(e.target.checked)}
                    className="w-3.5 h-3.5 accent-emerald-700 dark:accent-emerald-500"
                  />
                </div>
                <div className={`flex items-center gap-3 p-1.5 border border-[#E4DFD6] dark:border-[#2C2A27] rounded-xl transition-all ${isGradient ? "bg-[#FCFBF8] dark:bg-[#191816] opacity-100" : "bg-[#EFEBE3] dark:bg-[#22201D] opacity-40 pointer-events-none"}`}>
                  <input
                    type="color"
                    value={dotsColorSecondary}
                    onChange={(e) => setDotsColorSecondary(e.target.value)}
                    className="w-8 h-8 p-0 border-0 rounded-md cursor-pointer overflow-hidden bg-transparent"
                  />
                  <span className="text-xs font-mono font-medium text-stone-700 dark:text-stone-300">{dotsColorSecondary.toUpperCase()}</span>
                </div>
              </div>
            </div>

            <div className="mt-5 space-y-2">
              <div className="flex justify-between items-center mb-1">
                <label className="font-mono text-[10px] font-semibold text-stone-500 dark:text-stone-400 uppercase">Size</label>
                <span className="bg-emerald-700 text-white font-mono text-[10px] px-2 py-0.5 rounded-md font-semibold">{size}px</span>
              </div>
              <input
                type="range"
                min="100"
                max="600"
                step="10"
                value={size}
                onChange={(e) => setSize(Number(e.target.value))}
                className="w-full h-2 bg-[#E4DFD6] dark:bg-[#2C2A27] rounded-lg appearance-none cursor-pointer accent-emerald-700 dark:accent-emerald-500"
              />
            </div>
          </div>

          <div className="w-full bg-[#F7F5F0] dark:bg-[#141312] border border-[#E4DFD6] dark:border-[#2C2A27] rounded-2xl p-5 text-left">
            <div className="flex items-center gap-2 font-mono text-[11px] font-semibold text-stone-500 dark:text-stone-400 uppercase tracking-wider mb-3.5">
              <Upload size={15} />
              Center Logo
            </div>
            <div className="flex items-center gap-3">
              <div className="relative flex-1">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleLogoUpload}
                  className="hidden"
                  id="logo-upload"
                />
                <label
                  htmlFor="logo-upload"
                  className="flex items-center justify-center gap-2 w-full p-2.5 border-2 border-dashed border-[#D6CFC3] dark:border-[#34312D] rounded-xl text-xs font-semibold text-stone-600 dark:text-stone-400 hover:border-emerald-600 hover:text-emerald-700 dark:hover:text-emerald-400 cursor-pointer transition-all bg-[#FCFBF8] dark:bg-[#191816]"
                >
                  <Upload size={14} />
                  {logo ? "Change Logo" : "Upload Image"}
                </label>
              </div>
              {logo && (
                <button
                  onClick={() => setLogo(null)}
                  className="text-[11px] bg-rose-50 text-rose-600 dark:bg-rose-950/30 dark:text-rose-400 px-3 py-2.5 rounded-xl font-semibold hover:bg-rose-100 transition-colors uppercase cursor-pointer"
                >
                  Remove
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center lg:sticky lg:top-10">
          <div className="w-full bg-[#F7F5F0] dark:bg-[#141312] border border-[#E4DFD6] dark:border-[#2C2A27] rounded-2xl p-7 flex flex-col items-center">
            <div className="flex items-center gap-2 mb-5 text-emerald-700 dark:text-emerald-400 font-mono font-semibold text-xs uppercase tracking-wider">
              <QrCode size={18} />
              QR Code Preview
            </div>

            <div
              className={`
                p-5 bg-white dark:bg-[#191816] shadow-md border border-[#E4DFD6] dark:border-[#2C2A27] transition-all duration-500 w-full max-w-[300px] aspect-square flex items-center justify-center
                ${preset === "Circle" ? "rounded-full" : "rounded-2xl"}
                ${preset === "Heart" ? "ring-4 ring-rose-200/60" : ""}
                ${preset === "Neon" ? "shadow-[0_0_32px_rgba(0,245,212,0.3)]" : ""}
              `}
            >
              <div ref={qrRef} className="rounded-inherit overflow-hidden [&_canvas]:max-w-full [&_canvas]:h-auto flex items-center justify-center" />
            </div>

            <div className="mt-8 w-full space-y-4">
              <div className="flex gap-2">
                <div className="relative group">
                  <select
                    value={downloadExt}
                    onChange={(e) => setDownloadExt(e.target.value)}
                    className="appearance-none p-3 pr-8 border border-[#E4DFD6] dark:border-[#2C2A27] rounded-xl text-sm font-semibold bg-[#FCFBF8] dark:bg-[#191816] focus:outline-none focus:border-emerald-600 cursor-pointer text-zinc-900 dark:text-[#F4F1EA]"
                  >
                    <option value="png">PNG</option>
                    <option value="svg">SVG</option>
                  </select>
                  <div className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-stone-400">
                    <Layout size={14} />
                  </div>
                </div>
                <button
                  onClick={() => handleDownload()}
                  className="flex-1 flex items-center justify-center gap-2 bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white py-3 px-6 rounded-xl font-semibold text-sm shadow-xs transition-all cursor-pointer"
                >
                  <Download size={18} />
                  Download {downloadExt.toUpperCase()}
                </button>
              </div>

              <div className="flex items-center justify-center gap-2 font-mono text-[10px] text-stone-400 dark:text-stone-500 font-semibold uppercase tracking-widest">
                <div className="h-px w-8 bg-[#E4DFD6] dark:bg-[#2C2A27]" />
                Live Preview
                <div className="h-px w-8 bg-[#E4DFD6] dark:bg-[#2C2A27]" />
              </div>
            </div>

            <div className="mt-5 w-full p-4 bg-[#FCFBF8] dark:bg-[#191816] rounded-xl border border-[#E4DFD6] dark:border-[#2C2A27] text-left">
              <div className="flex items-center gap-2 text-stone-500 dark:text-stone-400 font-mono text-[10px] font-semibold uppercase mb-1 tracking-wider">
                <Type size={12} className="text-emerald-700 dark:text-emerald-400" />
                Source Data
              </div>
              <p className="text-xs text-stone-700 dark:text-stone-300 font-medium truncate max-w-[260px]">
                {url || "https://example.com"}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UrlToQr;