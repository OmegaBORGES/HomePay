const YOUTUBE_HOSTS = new Set(["youtube.com", "www.youtube.com", "m.youtube.com", "youtu.be", "www.youtu.be"]);
const VIMEO_HOSTS = new Set(["vimeo.com", "www.vimeo.com", "player.vimeo.com"]);
const DIRECT_VIDEO = /\.(mp4|webm|mov)(\?.*)?$/i;

export type ExternalVideoSource = { type: "iframe"; src: string } | { type: "video"; src: string } | { type: "link"; src: string };

function youtubeIdOf(url: URL): string | null {
  if (url.hostname.endsWith("youtu.be")) return url.pathname.slice(1) || null;
  if (url.pathname.startsWith("/shorts/") || url.pathname.startsWith("/embed/")) return url.pathname.split("/")[2] || null;
  return url.searchParams.get("v");
}

function vimeoIdOf(url: URL): string | null {
  const id = url.pathname.split("/").filter(Boolean).find((segment) => /^\d+$/.test(segment));
  return id ?? null;
}

export function externalVideoSource(rawUrl: string): ExternalVideoSource | null {
  let url: URL;
  try {
    url = new URL(rawUrl);
  } catch {
    return null;
  }
  if (url.protocol !== "https:") return null;
  const youtubeId = YOUTUBE_HOSTS.has(url.hostname) ? youtubeIdOf(url) : null;
  if (youtubeId) return { type: "iframe", src: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(youtubeId)}` };
  const vimeoId = VIMEO_HOSTS.has(url.hostname) ? vimeoIdOf(url) : null;
  if (vimeoId) return { type: "iframe", src: `https://player.vimeo.com/video/${vimeoId}` };
  if (DIRECT_VIDEO.test(url.pathname)) return { type: "video", src: url.toString() };
  return { type: "link", src: url.toString() };
}
