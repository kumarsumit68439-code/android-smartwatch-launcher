import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Latest firmware/app bundle the server offers */
const LATEST = {
  version: process.env.WATCH_LATEST_VERSION || "2.4.0",
  build: process.env.WATCH_LATEST_BUILD || "20261208",
  channel: process.env.WATCH_UPDATE_CHANNEL || "stable",
  sizeMb: 48,
  changelog: [
    "UI polish for app drawer and system panels",
    "Bug fixes for notifications and dialer",
    "Stability improvements for Google account sync",
    "Performance tweaks for weather and maps",
  ],
};

export async function GET(req: NextRequest) {
  const key =
    req.nextUrl.searchParams.get("key") ||
    req.headers.get("x-watch-api-key") ||
    "";

  const expected =
    process.env.WATCH_UPDATE_API_KEY ||
    process.env.WATCH_API_KEY ||
    process.env.GOOGLE_API_KEY ||
    "";

  if (!expected) {
    return NextResponse.json(
      {
        error: "Server missing WATCH_UPDATE_API_KEY (or WATCH_API_KEY) in Vercel env",
        setup: "Add WATCH_UPDATE_API_KEY in Vercel → Settings → Environment Variables",
      },
      { status: 503 }
    );
  }

  if (!key || key !== expected) {
    return NextResponse.json(
      { error: "Invalid or missing API key", available: false },
      { status: 401 }
    );
  }

  const clientVersion = req.nextUrl.searchParams.get("current") || "1.0.0";
  const available = clientVersion !== LATEST.version;

  return NextResponse.json({
    ok: true,
    available,
    current: clientVersion,
    latest: LATEST,
    checkedAt: new Date().toISOString(),
  });
}
