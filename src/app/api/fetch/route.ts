import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const maxDuration = 30;

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36";

function youtubeId(url: string): string | null {
  try {
    const u = new URL(url);
    if (u.hostname.includes("youtu.be")) return u.pathname.slice(1).split("/")[0] || null;
    if (u.hostname.includes("youtube.com")) {
      if (u.searchParams.get("v")) return u.searchParams.get("v");
      const m = u.pathname.match(/\/(embed|shorts|v)\/([^/?]+)/);
      if (m) return m[2];
    }
  } catch {
    /* ignore */
  }
  return null;
}

function escapeHtml(s: string) {
  return s
    .replace(/&/g, "&" + "amp;")
    .replace(/</g, "&" + "lt;")
    .replace(/>/g, "&" + "gt;")
    .replace(/"/g, "&" + "quot;");
}

async function handleYouTube(url: string, id: string) {
  let title = "YouTube Video";
  let author = "";
  let thumbnail = "https://i.ytimg.com/vi/" + id + "/hqdefault.jpg";

  try {
    const oembed = await fetch(
      "https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=" +
        id +
        "&format=json",
      { headers: { "User-Agent": UA } }
    );
    if (oembed.ok) {
      const j = await oembed.json();
      title = j.title || title;
      author = j.author_name || "";
      thumbnail = j.thumbnail_url || thumbnail;
    }
  } catch {
    /* ignore */
  }

  const html =
    "<!DOCTYPE html><html><head><title>" +
    escapeHtml(title) +
    "</title><style>body{font-family:system-ui;margin:16px;background:#0f0f0f;color:#f1f1f1}h1{font-size:22px;font-weight:700;color:#fff}.meta{color:#aaa;font-size:14px;margin:8px 0}a{color:#3ea6ff}.box{margin:16px 0;padding:12px;background:#212121;border-radius:12px}</style></head><body><h1>" +
    escapeHtml(title) +
    "</h1><p class=\"meta\">" +
    escapeHtml(author) +
    " · YouTube</p><div class=\"box\"><p>Video metadata loaded by custom engine.</p><p><a href=\"https://www.youtube.com/watch?v=" +
    id +
    "\">Open on YouTube</a></p></div></body></html>";

  return NextResponse.json({
    mode: "youtube",
    url,
    finalUrl: "https://www.youtube.com/watch?v=" + id,
    videoId: id,
    title,
    author,
    thumbnail,
    html,
    headers: { "content-type": "text/html" },
    cookies: [],
    status: 200,
  });
}

export async function GET(req: NextRequest) {
  const url = req.nextUrl.searchParams.get("url");
  if (!url) return NextResponse.json({ error: "Missing url" }, { status: 400 });

  let target: URL;
  try {
    target = new URL(url);
  } catch {
    return NextResponse.json({ error: "Invalid URL" }, { status: 400 });
  }
  if (!["http:", "https:"].includes(target.protocol)) {
    return NextResponse.json({ error: "Only http/https" }, { status: 400 });
  }

  const yt = youtubeId(target.toString());
  if (yt) return handleYouTube(target.toString(), yt);

  try {
    const res = await fetch(target.toString(), {
      redirect: "follow",
      headers: {
        "User-Agent": UA,
        Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.9",
      },
    });

    const contentType = res.headers.get("content-type") || "";
    const setCookie =
      typeof (res.headers as { getSetCookie?: () => string[] }).getSetCookie === "function"
        ? (res.headers as { getSetCookie: () => string[] }).getSetCookie()
        : [];
    const cookieHeader = res.headers.get("set-cookie");
    const cookies = setCookie.length ? setCookie : cookieHeader ? [cookieHeader] : [];

    let html = "";
    if (
      contentType.includes("html") ||
      contentType.includes("xml") ||
      contentType.includes("text") ||
      !contentType
    ) {
      html = await res.text();
      if (html.length > 1500000) html = html.slice(0, 1500000);
    } else {
      html =
        "<!DOCTYPE html><html><body><h1>Non-HTML response</h1><p>Content-Type: " +
        contentType +
        "</p><p>Status: " +
        res.status +
        "</p></body></html>";
    }

    const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    const title = titleMatch
      ? titleMatch[1].replace(/\s+/g, " ").trim()
      : target.hostname;

    return NextResponse.json({
      mode: "html",
      url: target.toString(),
      finalUrl: res.url || target.toString(),
      status: res.status,
      title,
      html,
      headers: {
        "content-type": contentType,
        server: res.headers.get("server") || "",
        "x-frame-options": res.headers.get("x-frame-options") || "",
      },
      cookies,
    });
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "Fetch failed";
    return NextResponse.json(
      {
        error: msg,
        mode: "error",
        html:
          "<!DOCTYPE html><html><body><h1>Could not load</h1><p>" +
          escapeHtml(msg) +
          "</p></body></html>",
      },
      { status: 502 }
    );
  }
}
