import { NextRequest, NextResponse } from "next/server";

async function getSpotifyToken() {
  const id = process.env.SPOTIFY_CLIENT_ID;
  const secret = process.env.SPOTIFY_CLIENT_SECRET;
  if (!id || !secret) return null;

  const basic = Buffer.from(`${id}:${secret}`).toString("base64");
  const res = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      Authorization: `Basic ${basic}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
  });
  if (!res.ok) {
    console.error("Spotify token error", await res.text());
    return null;
  }
  const data = await res.json();
  return data.access_token as string;
}

export async function GET(req: NextRequest) {
  try {
    const q = req.nextUrl.searchParams.get("q") || "bollywood hits";
    const token = await getSpotifyToken();
    if (!token) {
      return NextResponse.json(
        { error: "Spotify not configured. Add SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET." },
        { status: 503 }
      );
    }

    const url = new URL("https://api.spotify.com/v1/search");
    url.searchParams.set("q", q);
    url.searchParams.set("type", "track");
    // Spotify dev-mode apps: search limit max is 10 (since Feb 2026)
    url.searchParams.set("limit", "10");
    url.searchParams.set("market", "IN");

    const res = await fetch(url.toString(), {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) {
      console.error("Spotify search error", await res.text());
      return NextResponse.json({ error: "Spotify search failed" }, { status: 502 });
    }

    const data = await res.json();
    const tracks = (data.tracks?.items || []).map((t: any) => ({
      id: t.id,
      name: t.name,
      artist: (t.artists || []).map((a: any) => a.name).join(", "),
      album: t.album?.name,
      image: t.album?.images?.[2]?.url || t.album?.images?.[0]?.url || null,
      preview: t.preview_url,
      url: t.external_urls?.spotify,
      duration: t.duration_ms,
    }));

    return NextResponse.json({ tracks });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Spotify error" }, { status: 500 });
  }
}
