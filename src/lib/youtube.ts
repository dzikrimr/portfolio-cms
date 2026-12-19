export interface ParsedYouTubeLink {
  playlistId: string;
  fallbackVideoId: string;
}

/**
 * Extracts YouTube Playlist ID (`list=`) and optional Video ID (`v=` or `youtu.be/...`)
 * from any YouTube / YouTube Music URL or raw playlist ID.
 */
export function parseYouTubeMusicUrl(raw: string): ParsedYouTubeLink {
  const input = raw.trim();
  if (!input) return { playlistId: "", fallbackVideoId: "" };

  // Raw playlist ID pasted directly (e.g. PL..., OLAK5uy_..., RD...)
  if (/^(PL|UU|LL|FL|RD|OLAK5uy_)[A-Za-z0-9_-]{8,}$/.test(input)) {
    return { playlistId: input, fallbackVideoId: "" };
  }

  // Raw 11-char video ID
  if (/^[A-Za-z0-9_-]{11}$/.test(input)) {
    return { playlistId: "", fallbackVideoId: input };
  }

  try {
    const normalized = /^https?:\/\//i.test(input) ? input : `https://${input}`;
    const url = new URL(normalized);
    const playlistId = url.searchParams.get("list")?.trim() || "";
    let fallbackVideoId = url.searchParams.get("v")?.trim() || "";

    if (!fallbackVideoId && url.hostname.includes("youtu.be")) {
      const seg = url.pathname.replace(/^\/+/, "").split("/")[0];
      if (seg && /^[A-Za-z0-9_-]{11}$/.test(seg)) {
        fallbackVideoId = seg;
      }
    }

    return { playlistId, fallbackVideoId };
  } catch {
    const listMatch = input.match(/[?&]list=([A-Za-z0-9_-]+)/);
    const vMatch = input.match(/[?&]v=([A-Za-z0-9_-]{11})/);
    return {
      playlistId: listMatch?.[1] ?? "",
      fallbackVideoId: vMatch?.[1] ?? "",
    };
  }
}
