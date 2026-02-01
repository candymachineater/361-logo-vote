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
