import React, { useState } from "react";
import { Image as ImageIcon, Loader2, Upload } from "lucide-react";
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
  maxDimension?: number;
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
  maxDimension = 840,
  maxDataUrlLength = 220_000,
  preserveAlpha = false,
  previewClassName = "w-16 h-16",
  onUploadSuccess,
  onUploadError,
}) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const isDeviceUpload = value.startsWith("data:image/");
  const matchingPreset = presets.find((p) => p.url === value);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setIsProcessing(true);
    try {
      const compressed = await compressImageFile(file, {
        maxDimension,
        quality: 0.76,
        preserveAlpha,
        maxDataUrlLength,
      });
      onChange(compressed);
      onUploadSuccess?.();
    } catch {
      onUploadError?.("Could not process that image. Please try another photo.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="rounded-xl bg-[var(--prylo-bg)] border border-[var(--prylo-border)] p-3 space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-extrabold uppercase tracking-wide text-[var(--prylo-text)]">
          {label}
        </span>
        <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-[var(--prylo-surface)] text-[var(--prylo-primary)]">
          {isDeviceUpload ? "Device Photo Ready" : matchingPreset ? "Built-in Preset" : "Custom URL"}
        </span>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        {/* Live Thumbnail Preview */}
        <div
          className={`${previewClassName} shrink-0 rounded-xl bg-[var(--prylo-surface)] border border-[var(--prylo-border)] overflow-hidden flex items-center justify-center`}
        >
          {value ? (
            <img
              src={value}
              alt={`${label} preview`}
              className="w-full h-full object-cover"
            />
          ) : (
            <ImageIcon className="w-5 h-5 text-[var(--prylo-text-muted)]" />
          )}
        </div>

        <div className="flex-1 min-w-0 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <label className="h-9 px-3.5 rounded-xl bg-[var(--prylo-primary)] hover:bg-[var(--prylo-primary-hover)] text-[var(--prylo-on-primary)] text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer shrink-0 transition-colors">
              {isProcessing ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Upload className="w-3.5 h-3.5" />
              )}
              <span>{isProcessing ? "Compressing..." : "Upload Photo from Device"}</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>

            <select
              value={matchingPreset ? value : "__custom__"}
              onChange={(e) => {
                if (e.target.value !== "__custom__") {
                  onChange(e.target.value);
                }
              }}
              aria-label={`Choose preset ${label}`}
              className="h-9 px-2.5 rounded-xl bg-[var(--prylo-card)] border border-[var(--prylo-border)] text-xs font-bold text-[var(--prylo-text)]"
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
            className="w-full h-9 px-3 rounded-xl bg-[var(--prylo-card)] border border-[var(--prylo-border)] text-xs font-semibold text-[var(--prylo-text)] placeholder:text-[var(--prylo-text-muted)]"
          />
        </div>
      </div>
    </div>
  );
};
