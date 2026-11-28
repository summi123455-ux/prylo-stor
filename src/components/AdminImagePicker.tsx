import React, { useRef, useState } from "react";
import { CheckCircle2, Image as ImageIcon, Loader2, Upload } from "lucide-react";
import { compressImageFile } from "../utils/imageUpload";

export interface PresetImageOption {
  label: string;
  url: string;
}

interface AdminImagePickerProps {
  label?: string;
  value: string;
  onChange: (nextUrl: string) => void;
  presets: PresetImageOption[];
  maxWidth?: number;
  maxDimension?: number;
  quality?: number;
  maxDataUrlLength?: number;
  preserveAlpha?: boolean;
  previewClassName?: string;
  onUploadSuccess?: () => void;
  onUploadError?: (message: string) => void;
}

export const AdminImagePicker: React.FC<AdminImagePickerProps> = ({
  label = "Image",
  value,
  onChange,
  presets,
  maxWidth = 800,
  maxDimension = 1000,
  quality = 0.75,
  maxDataUrlLength = 160_000,
  preserveAlpha = false,
  previewClassName = "w-20 h-20",
  onUploadSuccess,
  onUploadError,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const isDeviceUpload = value.startsWith("data:image/");
  const matchingPreset = presets.find((p) => p.url === value);
  const approxKb = isDeviceUpload ? Math.max(1, Math.round((value.length * 0.75) / 1024)) : 0;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputEl = e.currentTarget;
    const file = inputEl.files?.[0];
    if (!file) return;

    setIsProcessing(true);
    try {
      const compressed = await compressImageFile(file, {
        maxWidth,
        maxDimension,
        quality,
        preserveAlpha,
        maxDataUrlLength,
      });
      onChange(compressed);
      onUploadSuccess?.();
    } catch {
      onUploadError?.("Could not read that photo. Please try another image from your gallery.");
    } finally {
      inputEl.value = "";
      setIsProcessing(false);
    }
  };

  return (
    <div className="rounded-xl bg-[var(--prylo-bg)] border border-[var(--prylo-border)] p-3.5 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-extrabold uppercase tracking-wide text-[var(--prylo-text)]">
          {label}
        </span>
        <span className="inline-flex items-center gap-1 text-[10.5px] font-bold px-2 py-0.5 rounded-md bg-[var(--prylo-surface)] text-[#B46928]">
          {isDeviceUpload && <CheckCircle2 className="w-3 h-3 shrink-0" />}
          <span>
            {isDeviceUpload
              ? `Device Photo Ready (${approxKb} KB)`
              : matchingPreset
                ? "Built-in Preset"
                : "Custom URL"}
          </span>
        </span>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center gap-3.5">
        {/* Live Instant Preview */}
        <div
          className={`${previewClassName} shrink-0 rounded-xl bg-[var(--prylo-surface)] border border-[var(--prylo-border)] overflow-hidden flex items-center justify-center shadow-xs`}
        >
          {value ? (
            <img
              src={value}
              alt={`${label} preview`}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          ) : (
            <ImageIcon className="w-5 h-5 text-[var(--prylo-text-muted)]" />
          )}
        </div>

        <div className="flex-1 min-w-0 space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            {/* Explicit mobile-friendly button triggering sr-only file input */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              aria-label={`Upload ${label} from device`}
              className="sr-only"
            />
            <button
              type="button"
              disabled={isProcessing}
              onClick={() => fileInputRef.current?.click()}
              className="min-h-[44px] px-4 rounded-xl bg-[#B46928] hover:bg-[#96531B] active:scale-[0.98] disabled:opacity-60 text-white text-xs sm:text-[13px] font-extrabold inline-flex items-center gap-2 shadow-xs transition-all cursor-pointer"
            >
              {isProcessing ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Upload className="w-4 h-4" strokeWidth={2.4} />
              )}
              <span>{isProcessing ? "Compressing Photo..." : "Upload Photo from Device"}</span>
            </button>

            <select
              value={matchingPreset ? value : "__custom__"}
              onChange={(e) => {
                if (e.target.value !== "__custom__") {
                  onChange(e.target.value);
                }
              }}
              aria-label={`Choose preset ${label}`}
              className="min-h-[44px] px-3 rounded-xl bg-[var(--prylo-card)] border border-[var(--prylo-border)] text-xs font-bold text-[var(--prylo-text)]"
            >
              <option value="__custom__">
                {isDeviceUpload ? "Uploaded Device Photo" : "Custom Image URL"}
              </option>
              {presets.map((img) => (
                <option key={img.url} value={img.url}>
                  Preset: {img.label}
                </option>
              ))}
            </select>
          </div>

          <input
            type="text"
            placeholder="Or paste Image URL (https://...)"
            value={isDeviceUpload ? "" : value}
            onChange={(e) => onChange(e.target.value)}
            className="w-full h-10 px-3 rounded-xl bg-[var(--prylo-card)] border border-[var(--prylo-border)] text-xs font-semibold text-[var(--prylo-text)] placeholder:text-[var(--prylo-text-muted)]"
          />
        </div>
      </div>
    </div>
  );
};
