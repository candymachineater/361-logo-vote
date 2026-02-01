"use client";

import { Logo } from "@/lib/types";
import { LogoCard } from "./logo-card";

interface LogoGridProps {
  logos: Logo[];
  selectedRanks?: Map<string, number>;
  onSelect?: (logo: Logo) => void;
  onDelete?: (logo: Logo) => void;
  selectable?: boolean;
}

export function LogoGrid({
  logos,
  selectedRanks,
  onSelect,
  onDelete,
  selectable = false,
}: LogoGridProps) {
  if (logos.length === 0) {
    return (
      <div className="text-center py-16 text-white/30">
        <p className="text-lg font-extralight tracking-wide">No logos uploaded yet.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
      {logos.map((logo, index) => (
        <div
          key={logo.id}
          className="animate-fadeIn"
          style={{ animationDelay: `${index * 80}ms` }}
        >
          <LogoCard
            logo={logo}
            rank={selectedRanks?.get(logo.id)}
            onSelect={onSelect}
            onDelete={onDelete}
            selectable={selectable}
          />
        </div>
      ))}
    </div>
  );
}
