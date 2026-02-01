"use client";

import { useState, useRef, DragEvent } from "react";

interface UploadZoneProps {
  onUpload: (file: File, name: string) => Promise<void>;
}

export function UploadZone({ onUpload }: UploadZoneProps) {
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [name, setName] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  function handleDragOver(e: DragEvent) {
    e.preventDefault();
    setDragging(true);
  }

  function handleDragLeave() {
    setDragging(false);
  }

  function handleDrop(e: DragEvent) {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith("image/")) {
      setSelectedFile(file);
      if (!name) {
        setName(file.name.replace(/\.[^.]+$/, ""));
      }
    }
  }

  function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      if (!name) {
        setName(file.name.replace(/\.[^.]+$/, ""));
      }
    }
  }

  async function handleSubmit() {
    if (!selectedFile || !name.trim()) return;
    setUploading(true);
    setError(null);
    try {
      await onUpload(selectedFile, name.trim());
      setSelectedFile(null);
      setName("");
      if (inputRef.current) inputRef.current.value = "";
    } catch {
      setError("Upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div>
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`border border-dashed rounded-lg p-10 text-center transition-all duration-300 ${
          dragging
            ? "border-white/50 bg-white/5"
            : "border-white/20 hover:border-white/30"
        }`}
      >
        <p className="text-white/60 font-extralight tracking-wide mb-1">
          {selectedFile ? selectedFile.name : "Drag & drop a logo image"}
        </p>
        <button
          onClick={() => inputRef.current?.click()}
          className="text-white/70 hover:text-white/90 font-extralight text-sm tracking-wide transition-colors duration-200 underline underline-offset-4 decoration-white/30 hover:decoration-white/50"
        >
          or browse files
        </button>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          onChange={handleFileSelect}
          className="hidden"
        />
      </div>

      {/* Upload Guidelines */}
      <div className="mt-4 px-1">
        <p className="text-white/50 text-xs font-extralight tracking-wider">
          Guidelines: White background, square ratio (1:1). PNG or SVG preferred.
        </p>
      </div>

      {selectedFile && (
        <div className="flex items-center justify-center gap-3 mt-6 animate-fadeIn">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Logo name"
            className="px-4 py-2 bg-white/5 border border-white/15 rounded-lg text-sm font-extralight text-white placeholder:text-white/40 focus:outline-none focus:border-white/40 transition-colors duration-200"
          />
          <button
            onClick={handleSubmit}
            disabled={uploading || !name.trim()}
            className="px-6 py-2 bg-white text-black rounded-lg font-light text-sm tracking-wide disabled:opacity-20 hover:bg-white/90 transition-all duration-200"
          >
            {uploading ? "Uploading..." : "Upload"}
          </button>
        </div>
      )}

      {error && (
        <p className="text-white/50 text-sm mt-4 text-center font-extralight">{error}</p>
      )}
    </div>
  );
}
