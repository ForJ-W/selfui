import { expect, it } from "vitest";
import {
  isNativePreviewFixture,
  isSafeDownloadHref,
  isSafeSnapshotAssetPath,
  nativeFixtureFor,
  nativePreviewManifestSchema,
  parseNativePreviewManifest,
  resolveNativeSnapshotUrl,
} from "./native-preview-protocol";

it("maps public and application routes to explicitly registered native scenes", () => {
  expect(nativeFixtureFor("component/button")).toBe("button");
  expect(nativeFixtureFor("application/authentication/sign-in")).toBe(
    "sign-in",
  );
  expect(nativeFixtureFor("component/select", "windows")).toBe("select");
  expect(nativeFixtureFor("component/select", "android")).toBe("select");
  expect(nativeFixtureFor("component/select", "macos")).toBe("select");
  expect(nativeFixtureFor("component/select", "ios")).toBe("select");
  expect(nativeFixtureFor("component/confirm-dialog", "macos")).toBe(
    "confirm-dialog",
  );
  expect(nativeFixtureFor("component/app-shell", "ios")).toBe("app-shell");
  expect(nativeFixtureFor("application/ai-agent/chat")).toBe("chat");
  expect(nativeFixtureFor("application/authentication/settings")).toBe(
    "auth-settings",
  );
  expect(nativeFixtureFor("application/account/settings")).toBe(
    "account-settings",
  );
  expect(nativeFixtureFor("component/use-field-id")).toBeUndefined();
  expect(isNativePreviewFixture("../button")).toBe(false);
});

it("accepts only safe relative snapshot asset paths and safe download URLs", () => {
  expect(isSafeSnapshotAssetPath("windows/button-light.png")).toBe(true);
  expect(isSafeSnapshotAssetPath("ios/sign-in-dark.webp")).toBe(true);
  expect(resolveNativeSnapshotUrl("windows/button-light.png")).toBe(
    "/native-previews/windows/button-light.png",
  );

  for (const badPath of [
    "",
    "/windows/button-light.png",
    "../secret.png",
    "windows\\button-light.png",
    "windows/button-light.svg",
    "windows/button-light.html",
    "windows/button\nlight.png",
  ]) {
    expect(isSafeSnapshotAssetPath(badPath)).toBe(false);
  }

  expect(isSafeDownloadHref("/native-downloads/selfui-winui-showcase.zip")).toBe(
    true,
  );
  expect(
    isSafeDownloadHref("https://for.shenmo.club/ui/selfui/releases/tag/1.1.28"),
  ).toBe(true);

  for (const badHref of [
    "javascript:alert(1)",
    "data:text/html,hi",
    "http://insecure.example.com/app.exe",
    "/native-downloads/../secret.zip",
    "//evil.example.com/app.exe",
  ]) {
    expect(isSafeDownloadHref(badHref)).toBe(false);
  }
});

it("parses valid snapshot manifests and strips invalid variants or unsafe paths", () => {
  const parsed = parseNativePreviewManifest({
    schema: nativePreviewManifestSchema,
    platforms: {
      windows: {
        version: "1.1.28",
        toolkit: "WinUI 3",
        capturedAt: "2026-12-16T08:00:00Z",
        status: "verified",
        download: {
          label: "SelfUI WinUI Showcase",
          format: "WinUI 3 x64",
          href: "https://for.shenmo.club/ui/selfui/releases",
          requirements: "Windows 10 1809+ (x64)",
        },
        fixtures: {
          button: [
            {
              id: "default",
              label: "浅色默认",
              theme: "light",
              src: "windows/button-light.png",
              width: 480,
              height: 280,
            },
            {
              id: "bad-path",
              label: "越界",
              theme: "light",
              src: "../../etc/passwd.png",
              width: 480,
              height: 280,
            },
          ],
          "../evil": [
            {
              id: "default",
              label: "非法",
              theme: "light",
              src: "windows/evil.png",
              width: 480,
              height: 280,
            },
          ],
        },
      },
      ios: {
        version: "1.1.28",
        toolkit: "SwiftUI",
        status: "pending-capture",
        fixtures: {},
      },
    },
  });

  expect(parsed).toEqual({
    schema: 1,
    platforms: {
      windows: {
        version: "1.1.28",
        toolkit: "WinUI 3",
        capturedAt: "2026-12-16T08:00:00Z",
        status: "verified",
        download: {
          label: "SelfUI WinUI Showcase",
          format: "WinUI 3 x64",
          href: "https://for.shenmo.club/ui/selfui/releases",
          requirements: "Windows 10 1809+ (x64)",
        },
        fixtures: {
          button: [
            {
              id: "default",
              label: "浅色默认",
              theme: "light",
              src: "windows/button-light.png",
              width: 480,
              height: 280,
            },
          ],
        },
      },
      ios: {
        version: "1.1.28",
        toolkit: "SwiftUI",
        capturedAt: undefined,
        status: "pending-capture",
        download: undefined,
        fixtures: {},
      },
    },
  });

  expect(parseNativePreviewManifest({ schema: 99, platforms: {} })).toBeUndefined();
  expect(parseNativePreviewManifest(null)).toBeUndefined();
});
