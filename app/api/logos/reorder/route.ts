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
