"use client";

import { useRef, useState } from "react";
import { Image as ImageIcon, LoaderCircle, Trash2, Upload } from "lucide-react";
import { compressImageToDataUrl } from "@/lib/image-compress";

interface ImageInputProps {
  name?: string;
  value: string;
  onValueChange: (dataUrl: string) => void;
  maxWidth?: number;
  className?: string;
}

function resolvePreview(src: string): string {
  const trimmed = src.trim();
  if (!trimmed) return "";
  if (
    trimmed.startsWith("data:") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("/portraits/")
  ) {
    return trimmed;
  }
  if (trimmed.startsWith("/")) return `https://dzikrimr.site${trimmed}`;
  return trimmed;
}

export function ImageInput({
  value,
  onValueChange,
  maxWidth = 1200,
  className = "",
}: ImageInputProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");

  const previewUrl = resolvePreview(value);
  const approxKb =
    value.startsWith("data:") ? Math.round((value.length * 3) / 4 / 1024) : null;

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setError("");
    setProcessing(true);
    try {
      const dataUrl = await compressImageToDataUrl(file, maxWidth, 0.84);
      onValueChange(dataUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to process image.");
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className={`space-y-2 ${className}`}>
      <div className="p-3.5 rounded-2xl bg-[#F4F4F0] border border-black/8 flex items-center gap-3.5">
        {/* Square Thumbnail Preview */}
        <div className="w-16 h-16 rounded-2xl bg-[#E6E6E0] border border-black/8 overflow-hidden shrink-0 flex items-center justify-center text-[#71717A]">
          {previewUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
          ) : (
            <ImageIcon size={20} />
          )}
        </div>

        {/* Status + Upload/Replace & Remove Actions */}
        <div className="flex-1 min-w-0 space-y-2">
          <div className="text-[12.5px] font-bold text-[#0A0A0B] truncate">
            {value
              ? approxKb !== null
                ? `Uploaded (${approxKb} KB · WebP)`
                : "Current photo"
              : "No photo uploaded"}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={processing}
              onClick={() => fileInputRef.current?.click()}
              className="h-8 px-3.5 rounded-full bg-white border border-black/10 text-[12px] font-bold text-[#0A0A0B] hover:bg-[#0A0A0B] hover:text-white transition-colors inline-flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
            >
              {processing ? (
                <LoaderCircle size={13} className="animate-spin" />
              ) : (
                <Upload size={12} />
              )}
              <span>{value ? "Replace photo" : "Upload photo"}</span>
            </button>

            {value && (
              <button
                type="button"
                disabled={processing}
                onClick={() => onValueChange("")}
                aria-label="Remove photo"
                title="Remove photo"
                className="w-8 h-8 rounded-full bg-white border border-black/10 text-[#71717A] hover:bg-red-600 hover:border-red-600 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <Trash2 size={13} />
              </button>
            )}
          </div>
        </div>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />

      {error && <p className="text-[12px] text-red-600">{error}</p>}
    </div>
  );
}
