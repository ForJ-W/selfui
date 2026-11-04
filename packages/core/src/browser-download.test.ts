import { afterEach, expect, it, vi } from "vitest";
import { downloadResource } from "./browser-download";
afterEach(() => vi.restoreAllMocks());
it("uses a hidden link, isolates new tabs and always cleans up", () => {
  let used: HTMLAnchorElement | null = null;
  vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (
    this: HTMLAnchorElement,
  ) {
    used = this;
    expect(this.isConnected).toBe(true);
  });
  downloadResource({
    url: "https://files.example.test/signed",
    filename: "report.txt",
    newTab: true,
  });
  expect(used).toHaveAttribute("download", "report.txt");
  expect(used).toHaveAttribute("rel", "noopener noreferrer");
  expect(used).toHaveAttribute("target", "_blank");
  expect(document.querySelector('a[download="report.txt"]')).toBeNull();
});
it.each([
  "javascript:alert(1)",
  "data:text/html,hi",
  "file:///secret",
  "https://u:p@files.example.test/",
])("rejects unsafe download URL %s", (url) => {
  expect(() => downloadResource({ url, filename: "x" })).toThrow("Unsupported");
});
it("cleans up when the browser refuses the interaction", () => {
  vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {
    throw new Error("blocked");
  });
  expect(() =>
    downloadResource({ url: "https://files.example.test/x", filename: "x" }),
  ).toThrow("blocked");
  expect(document.querySelector("a[download]")).toBeNull();
});
