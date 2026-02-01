# 361° Logo Vote App — Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build and deploy a Next.js app where founders upload logo options and their network votes on favourites via anonymous ranked-choice voting.

**Architecture:** Next.js 14 App Router with Vercel Blob for image storage and Vercel KV (Redis) for vote/logo metadata. Two interfaces: a public voting page at `/` and an admin page at `/admin/[slug]` protected only by an obscure URL slug set via env var.

**Tech Stack:** Next.js 14, React 18, TypeScript, Tailwind CSS, Vercel Blob (`@vercel/blob`), Vercel KV (`@vercel/kv`), nanoid, deployed to Vercel.

---

### Task 1: Scaffold Next.js Project

**Files:**
- Create: `package.json`, `tsconfig.json`, `tailwind.config.ts`, `postcss.config.js`, `next.config.js`, `.env.local`, `.gitignore`, `app/layout.tsx`, `app/globals.css`

**Step 1: Create Next.js app with create-next-app**

```bash
cd /home/iahme/Repos/361-logo-vote
npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir=false --import-alias="@/*" --use-npm
```

When prompted, accept defaults. The `.` target means it scaffolds into the existing directory.

**Step 2: Install dependencies**

```bash
cd /home/iahme/Repos/361-logo-vote
npm install @vercel/blob @vercel/kv nanoid@5 --legacy-peer-deps
npm install -D @types/node --legacy-peer-deps
```

**Step 3: Create `.env.local`**

Create `/home/iahme/Repos/361-logo-vote/.env.local`:

```env
ADMIN_SLUG=manage-361-logos-x7k9
BLOB_READ_WRITE_TOKEN=vercel_blob_placeholder
KV_URL=redis://localhost:6379
KV_REST_API_URL=placeholder
KV_REST_API_TOKEN=placeholder
KV_REST_API_READ_ONLY_TOKEN=placeholder
```

**Step 4: Update `.gitignore` to include `.env.local`**

Verify `.env.local` is already in `.gitignore` (create-next-app includes it by default). If not, add it.

**Step 5: Clean up boilerplate**

Replace `app/page.tsx` with a minimal placeholder:

```tsx
export default function Home() {
  return (
    <main className="min-h-screen flex items-center justify-center">
      <h1 className="text-4xl font-bold">361°</h1>
    </main>
  );
}
```

Replace `app/globals.css` with just Tailwind directives:

```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

Update `app/layout.tsx`:

```tsx
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "361° — Help Us Choose Our Logo",
  description:
    "Vote for the logo that best represents 361°, software engineering for ANZ construction.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>{children}</body>
    </html>
  );
}
```

**Step 6: Verify it runs**

```bash
cd /home/iahme/Repos/361-logo-vote && npm run dev
```

Visit `http://localhost:3000` — should show "361°" heading.

**Step 7: Commit**

```bash
git add -A && git commit -m "feat: scaffold Next.js project with Tailwind and dependencies"
```

---

### Task 2: Shared Types and KV/Blob Helpers

**Files:**
- Create: `lib/types.ts`, `lib/kv.ts`, `lib/blob.ts`

**Step 1: Create shared types**

Create `lib/types.ts`:

```ts
export interface Logo {
  id: string;
  name: string;
  blobUrl: string;
  uploadedAt: string;
  order: number;
}

export interface Vote {
  id: string;
  rankings: [string, string, string]; // [1st, 2nd, 3rd] logo IDs
  votedAt: string;
}

export interface LogoResult {
  logo: Logo;
  points: number;
  firstPlace: number;
  secondPlace: number;
  thirdPlace: number;
}
```

**Step 2: Create KV helpers**

Create `lib/kv.ts`:

```ts
import { kv } from "@vercel/kv";
import { Logo, Vote } from "./types";

const LOGO_PREFIX = "logos:";
const VOTE_PREFIX = "votes:";
const LOGO_INDEX_KEY = "logo_ids";
const VOTE_INDEX_KEY = "vote_ids";

// --- Logos ---

export async function getAllLogos(): Promise<Logo[]> {
  const ids: string[] = (await kv.smembers(LOGO_INDEX_KEY)) || [];
  if (ids.length === 0) return [];
  const logos = await Promise.all(
    ids.map((id) => kv.get<Logo>(`${LOGO_PREFIX}${id}`))
  );
  return logos
    .filter((l): l is Logo => l !== null)
    .sort((a, b) => a.order - b.order);
}

export async function getLogo(id: string): Promise<Logo | null> {
  return kv.get<Logo>(`${LOGO_PREFIX}${id}`);
}

export async function saveLogo(logo: Logo): Promise<void> {
  await kv.set(`${LOGO_PREFIX}${logo.id}`, logo);
  await kv.sadd(LOGO_INDEX_KEY, logo.id);
}

export async function deleteLogo(id: string): Promise<void> {
  await kv.del(`${LOGO_PREFIX}${id}`);
  await kv.srem(LOGO_INDEX_KEY, id);
}

export async function reorderLogos(orderedIds: string[]): Promise<void> {
  await Promise.all(
    orderedIds.map(async (id, index) => {
      const logo = await kv.get<Logo>(`${LOGO_PREFIX}${id}`);
      if (logo) {
        await kv.set(`${LOGO_PREFIX}${id}`, { ...logo, order: index });
      }
    })
  );
}

// --- Votes ---

export async function saveVote(vote: Vote): Promise<void> {
  await kv.set(`${VOTE_PREFIX}${vote.id}`, vote);
  await kv.sadd(VOTE_INDEX_KEY, vote.id);
}

export async function getAllVotes(): Promise<Vote[]> {
  const ids: string[] = (await kv.smembers(VOTE_INDEX_KEY)) || [];
  if (ids.length === 0) return [];
  const votes = await Promise.all(
    ids.map((id) => kv.get<Vote>(`${VOTE_PREFIX}${id}`))
  );
  return votes.filter((v): v is Vote => v !== null);
}
```

**Step 3: Create Blob helpers**

Create `lib/blob.ts`:

```ts
import { put, del } from "@vercel/blob";

export async function uploadLogoImage(
  filename: string,
  file: Buffer
): Promise<string> {
  const blob = await put(`logos/${filename}`, file, {
    access: "public",
  });
  return blob.url;
}

export async function deleteLogoImage(url: string): Promise<void> {
  await del(url);
}
```

**Step 4: Commit**

```bash
git add lib/ && git commit -m "feat: add shared types and KV/Blob helper functions"
```

---

### Task 3: API Routes — Logos

**Files:**
- Create: `app/api/logos/route.ts`, `app/api/logos/[id]/route.ts`, `app/api/logos/reorder/route.ts`

**Step 1: Create GET/POST logos route**

Create `app/api/logos/route.ts`:

```ts
import { NextRequest, NextResponse } from "next/server";
import { nanoid } from "nanoid";
import { getAllLogos, saveLogo } from "@/lib/kv";
import { uploadLogoImage } from "@/lib/blob";
import { Logo } from "@/lib/types";

export async function GET() {
  const logos = await getAllLogos();
  return NextResponse.json(logos);
}

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  const file = formData.get("file") as File | null;
  const name = formData.get("name") as string | null;

  if (!file || !name) {
    return NextResponse.json(
      { error: "File and name are required" },
      { status: 400 }
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const ext = file.name.split(".").pop() || "png";
  const id = nanoid(10);
  const filename = `${id}.${ext}`;

  const blobUrl = await uploadLogoImage(filename, buffer);

  const existingLogos = await getAllLogos();

  const logo: Logo = {
    id,
    name,
    blobUrl,
    uploadedAt: new Date().toISOString(),
    order: existingLogos.length,
  };

  await saveLogo(logo);

  return NextResponse.json(logo, { status: 201 });
}
```

**Step 2: Create DELETE logo route**

Create `app/api/logos/[id]/route.ts`:

```ts
import { NextRequest, NextResponse } from "next/server";
import { getLogo, deleteLogo } from "@/lib/kv";
import { deleteLogoImage } from "@/lib/blob";

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const logo = await getLogo(id);

  if (!logo) {
    return NextResponse.json({ error: "Logo not found" }, { status: 404 });
  }

  await deleteLogoImage(logo.blobUrl);
  await deleteLogo(id);

  return NextResponse.json({ success: true });
}
```

**Step 3: Create reorder route**

Create `app/api/logos/reorder/route.ts`:

```ts
import { NextRequest, NextResponse } from "next/server";
import { reorderLogos } from "@/lib/kv";

export async function PUT(request: NextRequest) {
  const { orderedIds } = await request.json();

  if (!Array.isArray(orderedIds)) {
    return NextResponse.json(
      { error: "orderedIds array required" },
      { status: 400 }
    );
  }

  await reorderLogos(orderedIds);

  return NextResponse.json({ success: true });
}
```

**Step 4: Commit**

```bash
git add app/api/logos/ && git commit -m "feat: add logo CRUD API routes"
```

---

### Task 4: API Routes — Voting & Results

**Files:**
- Create: `app/api/vote/route.ts`, `app/api/results/route.ts`

**Step 1: Create vote submission route**

Create `app/api/vote/route.ts`:

```ts
import { NextRequest, NextResponse } from "next/server";
import { nanoid } from "nanoid";
import { saveVote } from "@/lib/kv";
import { Vote } from "@/lib/types";

export async function POST(request: NextRequest) {
  const { rankings } = await request.json();

  if (
    !Array.isArray(rankings) ||
    rankings.length !== 3 ||
    rankings.some((r: unknown) => typeof r !== "string")
  ) {
    return NextResponse.json(
      { error: "rankings must be an array of exactly 3 logo IDs" },
      { status: 400 }
    );
  }

  const vote: Vote = {
    id: nanoid(10),
    rankings: rankings as [string, string, string],
    votedAt: new Date().toISOString(),
  };

  await saveVote(vote);

  return NextResponse.json({ success: true, voteId: vote.id }, { status: 201 });
}
```

**Step 2: Create results route**

Create `app/api/results/route.ts`:

```ts
import { NextResponse } from "next/server";
import { getAllLogos, getAllVotes } from "@/lib/kv";
import { LogoResult } from "@/lib/types";

export async function GET() {
  const [logos, votes] = await Promise.all([getAllLogos(), getAllVotes()]);

  const results: LogoResult[] = logos.map((logo) => {
    let points = 0;
    let firstPlace = 0;
    let secondPlace = 0;
    let thirdPlace = 0;

    for (const vote of votes) {
      if (vote.rankings[0] === logo.id) {
        points += 3;
        firstPlace++;
      } else if (vote.rankings[1] === logo.id) {
        points += 2;
        secondPlace++;
      } else if (vote.rankings[2] === logo.id) {
        points += 1;
        thirdPlace++;
      }
    }

    return { logo, points, firstPlace, secondPlace, thirdPlace };
  });

  results.sort((a, b) => b.points - a.points);

  return NextResponse.json({ results, totalVotes: votes.length });
}
```

**Step 3: Commit**

```bash
git add app/api/vote/ app/api/results/ && git commit -m "feat: add vote submission and results aggregation API routes"
```

---

### Task 5: Components — Logo Card and Logo Grid

**Files:**
- Create: `components/logo-card.tsx`, `components/logo-grid.tsx`

**Step 1: Create LogoCard component**

Create `components/logo-card.tsx`:

```tsx
"use client";

import Image from "next/image";
import { Logo } from "@/lib/types";

interface LogoCardProps {
  logo: Logo;
  rank?: number; // 1, 2, or 3 if selected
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
      className={`relative rounded-xl border-2 bg-white overflow-hidden transition-all ${
        rank
          ? "border-blue-500 shadow-lg ring-2 ring-blue-200"
          : "border-gray-200 hover:border-gray-300"
      } ${selectable ? "cursor-pointer" : ""}`}
      onClick={() => selectable && onSelect?.(logo)}
    >
      {rank && (
        <div className="absolute top-3 left-3 z-10 w-8 h-8 rounded-full bg-blue-500 text-white flex items-center justify-center text-sm font-bold shadow-md">
          {rank}
        </div>
      )}
      {onDelete && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete(logo);
          }}
          className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full bg-red-500 text-white flex items-center justify-center text-sm font-bold shadow-md hover:bg-red-600 transition-colors"
        >
          X
        </button>
      )}
      <div className="aspect-square relative bg-gray-50">
        <Image
          src={logo.blobUrl}
          alt={logo.name}
          fill
          className="object-contain p-4"
          sizes="(max-width: 768px) 50vw, 25vw"
        />
      </div>
      <div className="p-3 text-center">
        <p className="text-sm font-medium text-gray-700 truncate">
          {logo.name}
        </p>
      </div>
    </div>
  );
}
```

**Step 2: Create LogoGrid component**

Create `components/logo-grid.tsx`:

```tsx
"use client";

import { Logo } from "@/lib/types";
import { LogoCard } from "./logo-card";

interface LogoGridProps {
  logos: Logo[];
  selectedRanks?: Map<string, number>; // logoId -> rank (1,2,3)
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
      <div className="text-center py-12 text-gray-400">
        <p className="text-lg">No logos uploaded yet.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
      {logos.map((logo) => (
        <LogoCard
          key={logo.id}
          logo={logo}
          rank={selectedRanks?.get(logo.id)}
          onSelect={onSelect}
          onDelete={onDelete}
          selectable={selectable}
        />
      ))}
    </div>
  );
}
```

**Step 3: Commit**

```bash
git add components/logo-card.tsx components/logo-grid.tsx && git commit -m "feat: add LogoCard and LogoGrid components"
```

---

### Task 6: Components — Vote Selector

**Files:**
- Create: `components/vote-selector.tsx`

**Step 1: Create VoteSelector component**

Create `components/vote-selector.tsx`:

```tsx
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

  const selectedRanks = new Map(
    selected.map((id, i) => [id, i + 1])
  );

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
      <div className="mb-6 text-center">
        <p className="text-gray-600 mb-2">
          Click logos in order to rank your top 3 choices.
        </p>
        <div className="flex justify-center gap-3">
          {[0, 1, 2].map((i) => {
            const logoId = selected[i];
            const logo = logoId
              ? logos.find((l) => l.id === logoId)
              : null;
            return (
              <div
                key={i}
                className={`px-4 py-2 rounded-lg text-sm font-medium ${
                  logo
                    ? "bg-blue-100 text-blue-700"
                    : "bg-gray-100 text-gray-400"
                }`}
              >
                {labels[i]}: {logo ? logo.name : "—"}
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
        <p className="text-red-500 text-center mt-4">{error}</p>
      )}

      <div className="mt-8 text-center">
        <button
          onClick={handleSubmit}
          disabled={selected.length !== 3 || submitting}
          className="px-8 py-3 bg-blue-600 text-white rounded-lg font-medium text-lg disabled:opacity-40 disabled:cursor-not-allowed hover:bg-blue-700 transition-colors"
        >
          {submitting ? "Submitting..." : "Submit Vote"}
        </button>
        {selected.length > 0 && selected.length < 3 && (
          <p className="text-gray-400 text-sm mt-2">
            Select {3 - selected.length} more logo{selected.length < 2 ? "s" : ""}
          </p>
        )}
      </div>
    </div>
  );
}
```

**Step 2: Commit**

```bash
git add components/vote-selector.tsx && git commit -m "feat: add VoteSelector component with top-3 ranking interaction"
```

---

### Task 7: Components — Results Display

**Files:**
- Create: `components/results-display.tsx`

**Step 1: Create ResultsDisplay component**

Create `components/results-display.tsx`:

```tsx
"use client";

import Image from "next/image";
import { LogoResult } from "@/lib/types";

interface ResultsDisplayProps {
  results: LogoResult[];
  totalVotes: number;
  showBreakdown?: boolean; // admin view shows 1st/2nd/3rd counts
}

export function ResultsDisplay({
  results,
  totalVotes,
  showBreakdown = false,
}: ResultsDisplayProps) {
  const maxPoints = results.length > 0 ? results[0].points : 1;

  return (
    <div>
      <div className="text-center mb-8">
        <p className="text-gray-500 text-sm">
          {totalVotes} vote{totalVotes !== 1 ? "s" : ""} cast
        </p>
      </div>

      <div className="space-y-4 max-w-2xl mx-auto">
        {results.map((result, index) => (
          <div
            key={result.logo.id}
            className="flex items-center gap-4 bg-white rounded-xl p-4 border border-gray-100"
          >
            <div className="text-2xl font-bold text-gray-300 w-8 text-center">
              {index + 1}
            </div>
            <div className="w-16 h-16 relative rounded-lg overflow-hidden bg-gray-50 flex-shrink-0">
              <Image
                src={result.logo.blobUrl}
                alt={result.logo.name}
                fill
                className="object-contain p-1"
                sizes="64px"
              />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium text-gray-800 truncate">
                {result.logo.name}
              </p>
              <div className="mt-1 flex items-center gap-3">
                <div className="flex-1 bg-gray-100 rounded-full h-3 overflow-hidden">
                  <div
                    className="bg-blue-500 h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${maxPoints > 0 ? (result.points / maxPoints) * 100 : 0}%`,
                    }}
                  />
                </div>
                <span className="text-sm font-medium text-gray-600 w-16 text-right">
                  {result.points} pts
                </span>
              </div>
              {showBreakdown && (
                <div className="mt-1 flex gap-3 text-xs text-gray-400">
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
        <p className="text-center text-gray-400 py-8">
          No votes yet.
        </p>
      )}
    </div>
  );
}
```

**Step 2: Commit**

```bash
git add components/results-display.tsx && git commit -m "feat: add ResultsDisplay component with bar chart and optional breakdown"
```

---

### Task 8: Components — Upload Zone

**Files:**
- Create: `components/upload-zone.tsx`

**Step 1: Create UploadZone component**

Create `components/upload-zone.tsx`:

```tsx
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
    <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center">
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`mb-4 p-6 rounded-lg transition-colors ${
          dragging ? "bg-blue-50 border-blue-300" : "bg-gray-50"
        }`}
      >
        <p className="text-gray-500 mb-2">
          {selectedFile
            ? `Selected: ${selectedFile.name}`
            : "Drag & drop a logo image here"}
        </p>
        <button
          onClick={() => inputRef.current?.click()}
          className="text-blue-600 hover:text-blue-700 font-medium text-sm"
        >
          or click to browse
        </button>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          onChange={handleFileSelect}
          className="hidden"
        />
      </div>

      {selectedFile && (
        <div className="flex items-center justify-center gap-3">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Logo name"
            className="px-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            onClick={handleSubmit}
            disabled={uploading || !name.trim()}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg font-medium text-sm disabled:opacity-40 hover:bg-blue-700 transition-colors"
          >
            {uploading ? "Uploading..." : "Upload"}
          </button>
        </div>
      )}

      {error && <p className="text-red-500 text-sm mt-3">{error}</p>}
    </div>
  );
}
```

**Step 2: Commit**

```bash
git add components/upload-zone.tsx && git commit -m "feat: add UploadZone component with drag-and-drop support"
```

---

### Task 9: Public Voting Page

**Files:**
- Modify: `app/page.tsx`

**Step 1: Build the public voting page**

Replace `app/page.tsx`:

```tsx
"use client";

import { useState, useEffect, useCallback } from "react";
import { Logo, LogoResult } from "@/lib/types";
import { VoteSelector } from "@/components/vote-selector";
import { ResultsDisplay } from "@/components/results-display";

export default function Home() {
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
      <main className="min-h-screen flex items-center justify-center bg-gray-50">
        <p className="text-gray-400">Loading...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-12">
        {/* Hero */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-gray-900 mb-4">361°</h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            We&apos;re building the next generation of bespoke software solutions
            for the ANZ construction industry. Before we launch, we need your
            help — vote for the logo that best represents our vision.
          </p>
        </div>

        {/* Voting or Results */}
        {hasVoted && results ? (
          <div>
            <h2 className="text-2xl font-semibold text-gray-800 text-center mb-8">
              Results
            </h2>
            <ResultsDisplay results={results} totalVotes={totalVotes} />
            <p className="text-center text-gray-400 text-sm mt-8">
              Thank you for voting!
            </p>
          </div>
        ) : logos.length === 0 ? (
          <p className="text-center text-gray-400 py-12">
            No logos have been uploaded yet. Check back soon!
          </p>
        ) : (
          <VoteSelector logos={logos} onSubmit={handleVoteSubmit} />
        )}
      </div>
    </main>
  );
}
```

**Step 2: Commit**

```bash
git add app/page.tsx && git commit -m "feat: build public voting page with hero, voting, and results"
```

---

### Task 10: Admin Page

**Files:**
- Create: `app/admin/[slug]/page.tsx`

**Step 1: Build the admin page**

Create `app/admin/[slug]/page.tsx`:

```tsx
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
    // Check slug against env var via a simple API check
    // We validate client-side by checking if the slug matches what the server expects
    // For simplicity, we'll use a dedicated check endpoint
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
      <main className="min-h-screen flex items-center justify-center bg-gray-50">
        <p className="text-gray-400">Loading...</p>
      </main>
    );
  }

  if (!authorized) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-gray-50">
        <p className="text-gray-500">Not found.</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-5xl mx-auto px-4 py-12">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          361° Admin
        </h1>
        <p className="text-gray-500 mb-8">
          Upload logos and view voting results.
        </p>

        {/* Upload Section */}
        <section className="mb-12">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">
            Upload Logo
          </h2>
          <UploadZone onUpload={handleUpload} />
        </section>

        {/* Logo Management */}
        <section className="mb-12">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">
            Uploaded Logos ({logos.length})
          </h2>
          <LogoGrid logos={logos} onDelete={handleDelete} />
        </section>

        {/* Results */}
        <section>
          <h2 className="text-xl font-semibold text-gray-800 mb-4">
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
```

**Step 2: Create admin-check API route**

Create `app/api/admin-check/route.ts`:

```ts
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const slug = request.nextUrl.searchParams.get("slug");
  const expectedSlug = process.env.ADMIN_SLUG;

  return NextResponse.json({
    authorized: slug === expectedSlug,
  });
}
```

**Step 3: Commit**

```bash
git add app/admin/ app/api/admin-check/ && git commit -m "feat: build admin page with upload, logo management, and results dashboard"
```

---

### Task 11: Next.js Config for Images

**Files:**
- Modify: `next.config.js` (or `next.config.ts` depending on scaffold)

**Step 1: Configure image domains**

Update the Next.js config to allow Vercel Blob image URLs:

```js
/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.public.blob.vercel-storage.com",
      },
    ],
  },
};

module.exports = nextConfig;
```

**Step 2: Commit**

```bash
git add next.config.* && git commit -m "feat: configure Next.js to allow Vercel Blob image domains"
```

---

### Task 12: Vercel Setup & Deploy

**Files:**
- No new files

**Step 1: Install Vercel CLI if not present**

```bash
npm install -g vercel
```

**Step 2: Link project to Vercel**

```bash
cd /home/iahme/Repos/361-logo-vote && vercel link
```

Follow prompts — choose to create a new project, name it `361-logo-vote`.

**Step 3: Create Vercel KV store**

```bash
vercel kv create 361-logo-vote-kv
```

Then link it to the project. This will set `KV_URL`, `KV_REST_API_URL`, `KV_REST_API_TOKEN`, `KV_REST_API_READ_ONLY_TOKEN` env vars automatically.

**Step 4: Create Vercel Blob store**

```bash
vercel blob create 361-logo-vote-blob
```

Link it — sets `BLOB_READ_WRITE_TOKEN` automatically.

**Step 5: Set ADMIN_SLUG environment variable**

```bash
vercel env add ADMIN_SLUG
```

Enter the value: `manage-361-logos-x7k9` (or whatever slug you prefer).

**Step 6: Deploy**

```bash
cd /home/iahme/Repos/361-logo-vote && vercel --prod
```

**Step 7: Verify deployment**

- Visit the production URL — should see "361°" hero and "No logos uploaded yet."
- Visit `/admin/manage-361-logos-x7k9` — should see admin interface.
- Try an incorrect slug like `/admin/wrong` — should see "Not found."

**Step 8: Commit any Vercel-generated config**

```bash
git add -A && git commit -m "chore: add Vercel project configuration"
```

---

### Task 13: End-to-End Smoke Test

**Step 1: Upload test logos via admin**

Go to the deployed admin URL and upload 3-4 test logo images. Verify they appear in the grid.

**Step 2: Vote via public page**

Open the root URL in an incognito window. Verify:
- Intro text displays correctly with "361°"
- Logo grid shows uploaded logos
- Clicking 3 logos assigns ranks 1, 2, 3
- Submit vote works
- Results are displayed after voting

**Step 3: Return visit**

Reload the page — should show results directly (localStorage flag).

**Step 4: Check admin results**

Go to admin page — verify vote counts and 1st/2nd/3rd breakdown are correct.

**Step 5: Delete a logo**

Delete a test logo from admin. Verify it disappears and results update.
