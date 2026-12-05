import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  try {
    const key = process.env.YOUTUBE_API_KEY;
    if (!key) {
      return NextResponse.json(
        { error: "YouTube not configured. Add YOUTUBE_API_KEY." },
        { status: 503 }
      );
    }

    const q = req.nextUrl.searchParams.get("q") || "smartwatch";
    const url = new URL("https://www.googleapis.com/youtube/v3/search");
    url.searchParams.set("part", "snippet");
    url.searchParams.set("q", q);
    url.searchParams.set("type", "video");
    url.searchParams.set("maxResults", "10");
    url.searchParams.set("key", key);
    url.searchParams.set("regionCode", "IN");

    const res = await fetch(url.toString());
    if (!res.ok) {
      console.error("YouTube API error", await res.text());
      return NextResponse.json({ error: "YouTube search failed" }, { status: 502 });
    }

    const data = await res.json();
    const videos = (data.items || [])
      .map((item: any) => ({
        id: item.id?.videoId,
        title: item.snippet?.title,
        channel: item.snippet?.channelTitle,
        thumb:
          item.snippet?.thumbnails?.medium?.url ||
          item.snippet?.thumbnails?.default?.url,
        published: item.snippet?.publishedAt,
      }))
      .filter((v: any) => v.id);

    return NextResponse.json({ videos });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "YouTube error" }, { status: 500 });
  }
}
