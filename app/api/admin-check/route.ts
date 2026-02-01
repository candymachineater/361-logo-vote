import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const slug = request.nextUrl.searchParams.get("slug");
  const expectedSlug = process.env.ADMIN_SLUG;

  return NextResponse.json({
    authorized: slug === expectedSlug,
  });
}
