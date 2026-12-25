import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { parseYouTubeMusicUrl } from "@/lib/youtube";

const VALID_PLAYLIST_ID_RE = /^[A-Za-z0-9_-]{8,64}$/;

export interface PreviewTrack {
  videoId: string;
  title: string;
  author: string;
}

function decodeXml(str: string): string {
  return str
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

export async function GET(req: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const rawUrl = searchParams.get("url") || "";
  const { playlistId, fallbackVideoId } = parseYouTubeMusicUrl(rawUrl);

  if (!playlistId || !VALID_PLAYLIST_ID_RE.test(playlistId)) {
    return NextResponse.json(
      { ok: false, error: "Could not find a valid YouTube playlist ID (list=...) in that link." },
      { status: 400 }
    );
  }

  try {
    const feedUrl = `https://www.youtube.com/feeds/videos.xml?playlist_id=${encodeURIComponent(playlistId)}`;
    const res = await fetch(feedUrl, {
      cache: "no-store",
      signal: AbortSignal.timeout(7000),
      headers: { "User-Agent": "Mozilla/5.0" },
    });

    if (!res.ok) {
      return NextResponse.json(
        {
          ok: false,
          playlistId,
          fallbackVideoId,
          error: "Playlist is private, invalid, or unavailable from YouTube.",
        },
        { status: 200 }
      );
    }

    const xml = await res.text();
    const feedTitleMatch = xml.match(/<feed[\s\S]*?<title>([\s\S]*?)<\/title>/);
    const playlistTitle = feedTitleMatch ? decodeXml(feedTitleMatch[1].trim()) : "YouTube Playlist";

    const entries = [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)];
    const tracks: PreviewTrack[] = entries.slice(0, 5).map((m) => {
      const block = m[1];
      const videoId = block.match(/<yt:videoId>([\s\S]*?)<\/yt:videoId>/)?.[1]?.trim() || "";
      const title = decodeXml(block.match(/<title>([\s\S]*?)<\/title>/)?.[1]?.trim() || "Untitled");
      const author = decodeXml(block.match(/<author>\s*<name>([\s\S]*?)<\/name>/)?.[1]?.trim() || "");
      return { videoId, title, author };
    });

    return NextResponse.json({
      ok: true,
      playlistId,
      fallbackVideoId: fallbackVideoId || tracks[0]?.videoId || "",
      playlistTitle,
      trackCount: entries.length,
      tracks,
    });
  } catch {
    return NextResponse.json(
      { ok: false, playlistId, fallbackVideoId, error: "Failed to reach YouTube to verify playlist." },
      { status: 200 }
    );
  }
}
