"use client";

import { useState } from "react";
import { Logo } from "@/lib/types";
import { LogoGrid } from "./logo-grid";

interface VoteSelectorProps {
  logos: Logo[];
  onSubmit: (rankings: [string, string, string]) => Promise<void>;
}

export function VoteSelector({ logos, onSubmit }: VoteSelectorProps) {
  const [selected, setSelected] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedRanks = new Map(selected.map((id, i) => [id, i + 1]));

  function handleSelect(logo: Logo) {
    setSelected((prev) => {
      if (prev.includes(logo.id)) {
        return prev.filter((id) => id !== logo.id);
      }
      if (prev.length >= 3) return prev;
      return [...prev, logo.id];
    });
  }

  async function handleSubmit() {
    if (selected.length !== 3) return;
    setSubmitting(true);
    setError(null);
    try {
      await onSubmit(selected as [string, string, string]);
    } catch {
      setError("Failed to submit vote. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const labels = ["1st", "2nd", "3rd"];

  return (
    <div>
      <div className="mb-10 text-center">
        <p className="text-white/40 font-extralight tracking-wide mb-4">
          Select your top 3 in order of preference
        </p>
        <div className="flex justify-center gap-4">
          {[0, 1, 2].map((i) => {
            const logoId = selected[i];
            const logo = logoId ? logos.find((l) => l.id === logoId) : null;
            return (
              <div
                key={i}
                className={`px-5 py-2 rounded-full text-sm transition-all duration-300 ${
                  logo
                    ? "bg-white text-black font-light"
                    : "bg-white/5 text-white/30 font-extralight border border-white/10"
                }`}
              >
                {labels[i]}{logo ? `: ${logo.name}` : ""}
              </div>
            );
          })}
        </div>
      </div>

      <LogoGrid
        logos={logos}
        selectedRanks={selectedRanks}
        onSelect={handleSelect}
        selectable
      />

      {error && (
        <p className="text-white/60 text-center mt-6 font-extralight">{error}</p>
      )}

      <div className="mt-12 text-center">
        <button
          onClick={handleSubmit}
          disabled={selected.length !== 3 || submitting}
          className="px-10 py-3 bg-white text-black rounded-full font-light text-base tracking-wide disabled:opacity-20 disabled:cursor-not-allowed hover:bg-white/90 transition-all duration-300 hover:shadow-[0_0_30px_rgba(255,255,255,0.15)]"
        >
          {submitting ? "Submitting..." : "Submit Vote"}
        </button>
        {selected.length > 0 && selected.length < 3 && (
          <p className="text-white/25 text-xs mt-3 font-extralight tracking-wider">
            Select {3 - selected.length} more
          </p>
        )}
      </div>
    </div>
  );
}
