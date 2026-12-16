import { act, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import {
  nativePreviewManifestPath,
  nativePreviewManifestSchema,
} from "../../docs/native-preview-protocol";
import type { PreviewPlatform } from "../../docs/preview-platforms";
import NativeExamplePreview from "./NativeExamplePreview";
import { NativePreviewRuntime, useNativeFixturePreview } from "./runtime";

function Probe({ platform = "android" }: { platform?: PreviewPlatform }) {
  return (
    <NativePreviewRuntime platform={platform}>
      <Fixtures platform={platform} />
    </NativePreviewRuntime>
  );
}

function Fixtures({ platform }: { platform: PreviewPlatform }) {
  const button = useNativeFixturePreview(platform, "component/button");
  const signIn = useNativeFixturePreview(
    platform,
    "application/authentication/sign-in",
  );
  return <output>{`Button:${button.status} SignIn:${signIn.status}`}</output>;
}

afterEach(() => vi.unstubAllGlobals());

test("fetches the static snapshot manifest once on native tabs and caches it across platform switches", async () => {
  const fetch = vi.fn().mockResolvedValue(
    new Response(
      JSON.stringify({
        schema: nativePreviewManifestSchema,
        platforms: {
          android: {
            version: "1.1.28",
            toolkit: "Jetpack Compose",
            status: "verified",
            fixtures: {
              button: [
                {
                  id: "default",
                  label: "浅色默认",
                  theme: "light",
                  src: "android/button-light.png",
                  width: 480,
                  height: 280,
                },
              ],
            },
          },
          ios: {
            version: "1.1.28",
            toolkit: "SwiftUI",
            status: "verified",
            fixtures: {
              "sign-in": [
                {
                  id: "default",
                  label: "浅色默认",
                  theme: "light",
                  src: "ios/sign-in-light.png",
                  width: 480,
                  height: 848,
                },
              ],
            },
          },
        },
      }),
      { headers: { "content-type": "application/json" } },
    ),
  );
  vi.stubGlobal("fetch", fetch);

  const view = render(<Probe platform="web" />);
  expect(fetch).not.toHaveBeenCalled();

  view.rerender(<Probe platform="android" />);
  await screen.findByText("Button:ready SignIn:unavailable");
  expect(fetch).toHaveBeenCalledTimes(1);
  expect(fetch).toHaveBeenCalledWith(
    nativePreviewManifestPath,
    expect.objectContaining({ cache: "no-cache" }),
  );

  view.rerender(<Probe platform="ios" />);
  expect(screen.getByText("Button:unavailable SignIn:ready")).toBeVisible();
  expect(fetch).toHaveBeenCalledTimes(1);

  view.rerender(<Probe platform="web" />);
  expect(screen.getByText("Button:unavailable SignIn:unavailable")).toBeVisible();
});

test("does not interpret an HTML fallback response as a snapshot manifest", async () => {
  const fetch = vi.fn().mockResolvedValue(
    new Response("<html>SelfUI</html>", {
      headers: { "content-type": "text/html; charset=utf-8" },
    }),
  );
  vi.stubGlobal("fetch", fetch);
  render(<Probe />);
  expect(await screen.findByText("Button:unavailable SignIn:unavailable")).toBeVisible();
  expect(fetch).toHaveBeenCalledOnce();
});

test("shows a pending notice until the static manifest resolves", async () => {
  let finish!: (response: Response) => void;
  const pending = new Promise<Response>((resolve) => {
    finish = resolve;
  });
  vi.stubGlobal("fetch", vi.fn(() => pending));
  render(
    <NativePreviewRuntime platform="android">
      <NativeExamplePreview platform="android" target="component/button" />
    </NativePreviewRuntime>,
  );
  expect(screen.getByRole("status")).toHaveTextContent("正在加载原生快照");
  finish(Response.json({ schema: 1, platforms: {} }));
  expect(
    await screen.findByRole("heading", { name: "Android 原生快照待生成" }),
  ).toBeVisible();
});

test("aborts manifest fetch if the request stalls past timeout", () => {
  vi.useFakeTimers();
  try {
    const fetch = vi.fn(
      (_url: string, _init: RequestInit) => new Promise<Response>(() => {}),
    );
    vi.stubGlobal("fetch", fetch);
    render(<Probe />);
    expect(screen.getByText("Button:checking SignIn:checking")).toBeVisible();
    act(() => {
      vi.advanceTimersByTime(8_000);
    });
    expect(fetch.mock.calls[0][1].signal?.aborted).toBe(true);
    expect(screen.getByText("Button:unavailable SignIn:unavailable")).toBeVisible();
  } finally {
    vi.useRealTimers();
  }
});
