import { describe, expect, it } from "vitest";
import { safeNext } from "./next";
import { compact, timeAgo } from "./time";
import { imageProblem } from "./upload";

describe("safeNext", () => {
  it("keeps paths on this site", () => {
    expect(safeNext("?next=/p/123")).toBe("/p/123");
  });
  it("falls back to home when there is no next", () => {
    expect(safeNext("")).toBe("/");
  });
  it("refuses links to other sites", () => {
    expect(safeNext("?next=https://evil.example")).toBe("/");
    expect(safeNext("?next=//evil.example")).toBe("/");
  });
});

describe("timeAgo", () => {
  const now = Date.parse("2026-06-01T12:00:00Z");
  it("says just now under a minute", () => {
    expect(timeAgo("2026-06-01T11:59:30Z", now)).toBe("just now");
  });
  it("uses the biggest whole unit", () => {
    expect(timeAgo("2026-06-01T11:55:00Z", now)).toMatch(/5 min/);
    expect(timeAgo("2026-06-01T09:00:00Z", now)).toMatch(/3 hr/);
    expect(timeAgo("2026-05-31T12:00:00Z", now)).toBe("yesterday");
  });
});

describe("compact", () => {
  it("shortens big numbers", () => {
    expect(compact(950)).toBe("950");
    expect(compact(12_300)).toBe("12K");
  });
});

describe("imageProblem", () => {
  const file = (type: string, bytes: number) => new File([new Uint8Array(bytes)], "f", { type });
  it("accepts photos up to 10 MB", () => {
    expect(imageProblem(file("image/jpeg", 9 * 1024 * 1024))).toBeNull();
  });
  it("refuses bigger files and other types", () => {
    expect(imageProblem(file("image/png", 11 * 1024 * 1024))).toMatch(/10 MB/);
    expect(imageProblem(file("application/pdf", 10))).toMatch(/JPG/);
  });
});
