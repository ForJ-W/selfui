import { describe, expect, it } from "vitest";
import {
  formatBytes,
  formatDate,
  getErrorMessage,
  parseHttpUrl,
} from "./index";

describe("formatBytes", () => {
  it("formats binary units and rejects invalid values", () => {
    expect(formatBytes(0)).toBe("0 B");
    expect(formatBytes(1536, "en-US")).toBe("1.5 KiB");
    expect(formatBytes(-1)).toBe("—");
    expect(formatBytes(Number.NaN)).toBe("—");
  });
});

describe("formatDate", () => {
  it("uses configurable locale and fallback values", () => {
    expect(formatDate(undefined, { fallback: "unknown" })).toBe("unknown");
    expect(formatDate("0001-01-01")).toBe("—");
    expect(formatDate("invalid")).toBe("—");
    expect(
      formatDate(new Date("2026-10-28T10:30:00Z"), {
        locale: "en-US",
        timeZone: "UTC",
      }),
    ).toBe("10/28, 10:30 AM");
  });
});

describe("parseHttpUrl", () => {
  it("accepts only credential-free HTTP URLs", () => {
    expect(parseHttpUrl("https://example.com/path")).toBe(
      "https://example.com/path",
    );
    expect(parseHttpUrl("javascript:alert(1)")).toBeUndefined();
    expect(parseHttpUrl("https://user:secret@example.com")).toBeUndefined();
  });
});

describe("getErrorMessage", () => {
  it("uses an error message or a caller-owned fallback", () => {
    expect(getErrorMessage(new Error("failure"), "fallback")).toBe("failure");
    expect(getErrorMessage("unknown", "fallback")).toBe("fallback");
  });
});
