import { describe, expect, it } from "vitest";
import { externalVideoSource } from "./video-embed.ts";

describe("externalVideoSource", () => {
  it("embeds YouTube watch, short and youtu.be links", () => {
    const expected = { type: "iframe", src: "https://www.youtube-nocookie.com/embed/abc123" };
    expect(externalVideoSource("https://www.youtube.com/watch?v=abc123")).toEqual(expected);
    expect(externalVideoSource("https://youtu.be/abc123")).toEqual(expected);
    expect(externalVideoSource("https://www.youtube.com/shorts/abc123")).toEqual(expected);
  });

  it("embeds Vimeo links", () => {
    expect(externalVideoSource("https://vimeo.com/76979871")).toEqual({ type: "iframe", src: "https://player.vimeo.com/video/76979871" });
  });

  it("plays direct video files", () => {
    expect(externalVideoSource("https://cdn.exemplo.com/decorado.mp4")).toEqual({ type: "video", src: "https://cdn.exemplo.com/decorado.mp4" });
  });

  it("falls back to a plain link and rejects insecure or invalid URLs", () => {
    expect(externalVideoSource("https://construtora.com/tour")).toEqual({ type: "link", src: "https://construtora.com/tour" });
    expect(externalVideoSource("http://youtube.com/watch?v=x")).toBeNull();
    expect(externalVideoSource("não é url")).toBeNull();
  });
});
