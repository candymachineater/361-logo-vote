"use client";

import Image from "next/image";
import { Logo } from "@/lib/types";

interface LogoCardProps {
  logo: Logo;
  rank?: number;
  onSelect?: (logo: Logo) => void;
  onDelete?: (logo: Logo) => void;
  selectable?: boolean;
}

export function LogoCard({
  logo,
  rank,
  onSelect,
  onDelete,
  selectable = false,
}: LogoCardProps) {
  return (
    <div
      className={`group relative rounded-lg border overflow-hidden transition-all duration-300 ease-out ${
        rank
          ? "border-white/60 shadow-[0_0_20px_rgba(255,255,255,0.1)]"
          : "border-white/10 hover:border-white/30"
      } ${selectable ? "cursor-pointer hover:scale-[1.02]" : ""}`}
      onClick={() => selectable && onSelect?.(logo)}
    >
      {rank && (
        <div className="absolute top-3 left-3 z-10 w-8 h-8 rounded-full bg-white text-black flex items-center justify-center text-sm font-medium shadow-lg transition-transform duration-200">
          {rank}
        </div>
      )}
      {onDelete && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete(logo);
          }}
          className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full bg-white/10 text-white/60 flex items-center justify-center text-xs font-light opacity-0 group-hover:opacity-100 transition-opacity duration-200 hover:bg-white/20 hover:text-white"
          aria-label="Delete logo"
        >
          ✕
        </button>
      )}
      <div className="aspect-square relative bg-white">
        <Image
          src={logo.blobUrl}
          alt={logo.name}
          fill
          className="object-contain p-6"
          sizes="(max-width: 768px) 50vw, 25vw"
        />
      </div>
      <div className="p-3 text-center bg-black">
        <p className="text-sm font-extralight text-white/70 truncate tracking-wide">
          {logo.name}
        </p>
      </div>
    </div>
  );
}
