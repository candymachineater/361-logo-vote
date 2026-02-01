"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Logo, LogoResult } from "@/lib/types";
import { VoteSelector } from "@/components/vote-selector";
import { ResultsDisplay } from "@/components/results-display";

export default function VotePage() {
  const [logos, setLogos] = useState<Logo[]>([]);
  const [hasVoted, setHasVoted] = useState(false);
  const [results, setResults] = useState<LogoResult[] | null>(null);
  const [totalVotes, setTotalVotes] = useState(0);
  const [loading, setLoading] = useState(true);

  const fetchResults = useCallback(async () => {
    const res = await fetch("/api/results");
    const data = await res.json();
    setResults(data.results);
    setTotalVotes(data.totalVotes);
  }, []);

  useEffect(() => {
    const voted = localStorage.getItem("361-voted");
    if (voted) {
      setHasVoted(true);
    }

    async function load() {
      const res = await fetch("/api/logos");
      const data = await res.json();
      setLogos(data);
      setLoading(false);
    }

    load();
  }, []);

  useEffect(() => {
    if (hasVoted) {
      fetchResults();
    }
  }, [hasVoted, fetchResults]);

  async function handleVoteSubmit(rankings: [string, string, string]) {
    const res = await fetch("/api/vote", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rankings }),
    });

    if (!res.ok) throw new Error("Vote failed");

    localStorage.setItem("361-voted", "true");
    setHasVoted(true);
  }

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse">
          <p className="text-white/20 font-extralight tracking-widest text-sm">
            Loading
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen">
      <div className="max-w-4xl mx-auto px-6 py-16">
        {/* Header */}
        <div className="text-center mb-16 animate-fadeIn">
          <Link
            href="/"
            className="inline-block text-3xl font-extralight text-white/60 tracking-tight hover:text-white/80 transition-colors duration-300 mb-4"
          >
            361°
          </Link>
          <div className="w-8 h-px bg-white/10 mx-auto mb-4" />
          <p className="text-sm font-extralight text-white/25 tracking-wider">
            {hasVoted ? "Thank you for your vote" : "Rank your top 3 choices"}
          </p>
        </div>

        {/* Voting or Results */}
        {hasVoted && results ? (
          <div className="animate-fadeIn">
            <h2 className="text-lg font-extralight text-white/40 text-center mb-10 tracking-wider">
              Results
            </h2>
            <ResultsDisplay results={results} totalVotes={totalVotes} />
          </div>
        ) : logos.length === 0 ? (
          <p className="text-center text-white/20 py-16 font-extralight tracking-wide">
            No logos have been uploaded yet. Check back soon.
          </p>
        ) : (
          <VoteSelector logos={logos} onSubmit={handleVoteSubmit} />
        )}
      </div>
    </main>
  );
}
