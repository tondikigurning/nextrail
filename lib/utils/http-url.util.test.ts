import { describe, expect, it } from "vitest";
import { httpUrlSchema } from "./http-url.util";

describe("httpUrlSchema", () => {
  it.each([
    "http://localhost:3000/path",
    "https://127.0.0.1:8443",
    "HTTPS://example.com/path?query=value#section",
  ])("accepts the HTTP(S) URL %s", (url) => {
    expect(httpUrlSchema.parse(url)).toBe(url);
  });

  it("trims surrounding whitespace", () => {
    expect(httpUrlSchema.parse("  https://example.com/path  ")).toBe(
      "https://example.com/path",
    );
  });

  it.each([
    "JaVaScRiPt:",
    "data:,hello",
    "ftp://example.com",
    "/relative",
    "//example.com",
    "https:example.com",
    "https://",
  ])("rejects the URL %s", (url) => {
    expect(httpUrlSchema.safeParse(url).success).toBe(false);
  });
});
