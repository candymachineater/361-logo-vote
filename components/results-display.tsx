"use client";

import Image from "next/image";
import { LogoResult } from "@/lib/types";

interface ResultsDisplayProps {
  results: LogoResult[];
  totalVotes: number;
  showBreakdown?: boolean;
}

export function ResultsDisplay({
  results,
  totalVotes,
  showBreakdown = false,
}: ResultsDisplayProps) {
  const maxPoints = results.length > 0 ? results[0].points : 1;

  return (
    <div>
      <div className="text-center mb-10">
        <p className="text-white/50 text-sm font-extralight tracking-wider">
          {totalVotes} vote{totalVotes !== 1 ? "s" : ""} cast
        </p>
      </div>

      <div className="space-y-3 max-w-2xl mx-auto">
        {results.map((result, index) => (
          <div
            key={result.logo.id}
            className="flex items-center gap-5 rounded-lg p-4 border border-white/10 hover:border-white/20 transition-all duration-300 animate-fadeIn"
            style={{ animationDelay: `${index * 100}ms` }}
          >
            <div className="text-2xl font-extralight text-white/40 w-8 text-center">
              {index + 1}
            </div>
            <div className="w-14 h-14 relative rounded-md overflow-hidden bg-white flex-shrink-0">
              <Image
                src={result.logo.blobUrl}
                alt={result.logo.name}
                fill
                className="object-contain p-1"
                sizes="56px"
              />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-light text-white/80 truncate tracking-wide text-sm">
                {result.logo.name}
              </p>
              <div className="mt-2 flex items-center gap-3">
                <div className="flex-1 bg-white/5 rounded-full h-1.5 overflow-hidden">
                  <div
                    className="bg-white/50 h-full rounded-full transition-all duration-700 ease-out"
                    style={{
                      width: `${maxPoints > 0 ? (result.points / maxPoints) * 100 : 0}%`,
                    }}
                  />
                </div>
                <span className="text-xs font-extralight text-white/60 w-14 text-right tracking-wider">
                  {result.points} pts
                </span>
              </div>
              {showBreakdown && (
                <div className="mt-1.5 flex gap-4 text-[11px] text-white/50 font-extralight tracking-wider">
                  <span>1st: {result.firstPlace}</span>
                  <span>2nd: {result.secondPlace}</span>
                  <span>3rd: {result.thirdPlace}</span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {results.length === 0 && (
        <p className="text-center text-white/50 py-12 font-extralight tracking-wide">
          No votes yet.
        </p>
      )}
    </div>
  );
}
