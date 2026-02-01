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
