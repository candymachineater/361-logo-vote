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
