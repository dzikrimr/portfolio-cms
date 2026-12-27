"use client";

import { useRef, useState } from "react";
import { LoaderCircle, Plus, X } from "lucide-react";
import { compressImageToDataUrl } from "@/lib/image-compress";

interface ImageListInputProps {
  name?: string;
  value: string[];
  onValueChange: (images: string[]) => void;
  maxImages?: number;
  className?: string;
}

function resolvePreview(src: string): string {
  const trimmed = src.trim();
  if (!trimmed) return "";
  if (
    trimmed.startsWith("data:") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://")
  ) {
    return trimmed;
  }
  if (trimmed.startsWith("/")) return `https://dzikrimr.site${trimmed}`;
  return trimmed;
}

export function ImageListInput({
  value,
  onValueChange,
  maxImages = 6,
  className = "",
}: ImageListInputProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");

  const handleFilesChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (files.length === 0) return;

    const remaining = Math.max(0, maxImages - value.length);
    if (remaining === 0) {
      setError(`Maximum ${maxImages} screenshots per project.`);
      return;
    }

    setError("");
    setProcessing(true);
    try {
      const nextUrls: string[] = [];
      for (const file of files.slice(0, remaining)) {
        const dataUrl = await compressImageToDataUrl(file, 1400, 0.82);
        nextUrls.push(dataUrl);
      }
      onValueChange([...value, ...nextUrls]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to process image.");
    } finally {
      setProcessing(false);
    }
  };

  const removeAt = (idx: number) => {
    onValueChange(value.filter((_, i) => i !== idx));
  };

  return (
    <div className={`space-y-2.5 ${className}`}>
      <div className="p-3.5 rounded-2xl bg-[#F4F4F0] border border-black/8 space-y-3">
        {value.length > 0 && (
          <div className="grid grid-cols-3 gap-2">
            {value.map((src, idx) => (
              <div
                key={`${idx}-${src.slice(0, 24)}`}
                className="relative aspect-[16/11] rounded-xl overflow-hidden bg-[#E6E6E0] border border-black/8 group"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={resolvePreview(src)}
                  alt={`Screenshot ${idx + 1}`}
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => removeAt(idx)}
                  aria-label="Remove screenshot"
                  className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-[#0A0A0B]/85 text-white flex items-center justify-center opacity-90 hover:opacity-100 transition-opacity cursor-pointer"
                >
                  <X size={12} />
                </button>
              </div>
            ))}
          </div>
        )}

        <button
          type="button"
          disabled={processing || value.length >= maxImages}
          onClick={() => fileInputRef.current?.click()}
          className="w-full h-10 rounded-full bg-white border border-black/10 text-[12.5px] font-bold text-[#0A0A0B] hover:bg-[#0A0A0B] hover:text-white transition-colors inline-flex items-center justify-center gap-1.5 disabled:opacity-45 cursor-pointer"
        >
          {processing ? (
            <LoaderCircle size={14} className="animate-spin" />
          ) : (
            <Plus size={14} />
          )}
          <span>
            {processing
              ? "Compressing..."
              : value.length >= maxImages
                ? `Max ${maxImages} photos reached`
                : "Upload screenshots"}
          </span>
        </button>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={handleFilesChange}
        className="hidden"
      />

      {error && <p className="text-[12px] text-red-600">{error}</p>}
    </div>
  );
}
