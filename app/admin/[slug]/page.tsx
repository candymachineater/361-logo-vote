"use client";

import { useState, useEffect, useCallback, use } from "react";
import { Logo, LogoResult } from "@/lib/types";
import { UploadZone } from "@/components/upload-zone";
import { LogoGrid } from "@/components/logo-grid";
import { ResultsDisplay } from "@/components/results-display";

export default function AdminPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const [authorized, setAuthorized] = useState<boolean | null>(null);
  const [logos, setLogos] = useState<Logo[]>([]);
  const [results, setResults] = useState<LogoResult[]>([]);
  const [totalVotes, setTotalVotes] = useState(0);

  const fetchLogos = useCallback(async () => {
    const res = await fetch("/api/logos");
    setLogos(await res.json());
  }, []);

  const fetchResults = useCallback(async () => {
    const res = await fetch("/api/results");
    const data = await res.json();
    setResults(data.results);
    setTotalVotes(data.totalVotes);
  }, []);

  useEffect(() => {
    async function checkAuth() {
      const res = await fetch(`/api/admin-check?slug=${encodeURIComponent(slug)}`);
      const data = await res.json();
      setAuthorized(data.authorized);
    }
    checkAuth();
  }, [slug]);

  useEffect(() => {
    if (authorized) {
      fetchLogos();
      fetchResults();
    }
  }, [authorized, fetchLogos, fetchResults]);

  async function handleUpload(file: File, name: string) {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("name", name);

    const res = await fetch("/api/logos", {
      method: "POST",
      body: formData,
    });

    if (!res.ok) throw new Error("Upload failed");
    await fetchLogos();
  }

  async function handleDelete(logo: Logo) {
    const res = await fetch(`/api/logos/${logo.id}`, {
      method: "DELETE",
    });

    if (!res.ok) throw new Error("Delete failed");
    await fetchLogos();
    await fetchResults();
  }

  if (authorized === null) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse">
          <p className="text-white/20 font-extralight tracking-widest text-sm">Loading</p>
        </div>
      </main>
    );
  }

  if (!authorized) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <p className="text-white/30 font-extralight tracking-wide">Not found.</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen">
      <div className="max-w-5xl mx-auto px-6 py-16">
        <div className="mb-16 animate-fadeIn">
          <h1 className="text-4xl font-extralight text-white tracking-tight mb-2">
            361° Admin
          </h1>
          <p className="text-white/60 font-extralight tracking-wide">
            Upload logos and view voting results.
          </p>
        </div>

        {/* Upload Section */}
        <section className="mb-20 animate-fadeIn" style={{ animationDelay: "100ms" }}>
          <h2 className="text-sm font-light text-white/60 tracking-widest uppercase mb-6">
            Upload Logo
          </h2>
          <UploadZone onUpload={handleUpload} />
          <div className="mt-4 p-4 rounded-lg border border-white/10">
            <p className="text-xs font-extralight text-white/50 tracking-wider leading-relaxed">
              Upload guidelines: Use logos with a <span className="text-white/70">white background</span> and
              a <span className="text-white/70">square (1:1) aspect ratio</span> for consistency. PNG or SVG format preferred.
            </p>
          </div>
        </section>

        {/* Logo Management */}
        <section className="mb-20 animate-fadeIn" style={{ animationDelay: "200ms" }}>
          <h2 className="text-sm font-light text-white/60 tracking-widest uppercase mb-6">
            Uploaded Logos
            <span className="ml-2 text-white/40">{logos.length}</span>
          </h2>
          <LogoGrid logos={logos} onDelete={handleDelete} />
        </section>

        {/* Results */}
        <section className="animate-fadeIn" style={{ animationDelay: "300ms" }}>
          <h2 className="text-sm font-light text-white/60 tracking-widest uppercase mb-6">
            Voting Results
          </h2>
          <ResultsDisplay
            results={results}
            totalVotes={totalVotes}
            showBreakdown
          />
        </section>
      </div>
    </main>
  );
}
