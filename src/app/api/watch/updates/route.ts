import { NextRequest, NextResponse } from "next/server";
import { randomBytes } from "crypto";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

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
};\n
function payload(clientVersion: string, mode: string) {
  const available = clientVersion !== LATEST.version;
  return {
    ok: true,
    mode,
    available,
    current: clientVersion,
    latest: LATEST,
    checkedAt: new Date().toISOString(),
  };
}

/** GET: check updates — key required unless mode=playground */
export async function GET(req: NextRequest) {
  const mode = (req.nextUrl.searchParams.get("mode") || "").toLowerCase();
  const clientVersion = req.nextUrl.searchParams.get("current") || "1.0.0";
  const key =
    req.nextUrl.searchParams.get("key") ||
    req.headers.get("x-watch-api-key") ||
    "";

  // Playground: no API key needed — select & check only
  if (mode === "playground" || mode === "demo") {
    return NextResponse.json({
      ...payload(clientVersion, "playground"),
      note: "Playground check — no API key required",
    });
  }

  const expected =
    process.env.WATCH_UPDATE_API_KEY ||
    process.env.WATCH_API_KEY ||
    process.env.GOOGLE_API_KEY ||
    "";

  if (!expected) {
    return NextResponse.json(
      {
        error: "Server missing WATCH_UPDATE_API_KEY in Vercel env",
        tip: "Create a key in the watch app, then paste the same value into Vercel WATCH_UPDATE_API_KEY",
        playground: "Use mode=playground to test without a key",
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

  return NextResponse.json(payload(clientVersion, "secured"));
}

/** POST: create a new watch update API key (client stores it; set same value in Vercel) */
export async function POST(req: NextRequest) {
  let body: { action?: string } = {};
  try {
    body = await req.json();
  } catch {
    body = {};
  }

  if (body.action !== "create") {
    return NextResponse.json({ error: "action must be create" }, { status: 400 });
  }

  const key = "wsk_" + randomBytes(24).toString("hex");

  return NextResponse.json({
    ok: true,
    apiKey: key,
    createdAt: new Date().toISOString(),
    instructions: [
      "Key created in app",
      "Copy this key into Vercel → Environment Variables → WATCH_UPDATE_API_KEY",
      "Redeploy, then Verify key works for secured update checks",
      "Playground tab works without any key",
    ],
  });
}
