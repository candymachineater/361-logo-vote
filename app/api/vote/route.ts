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
