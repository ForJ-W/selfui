import { act, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import type { PreviewPlatform } from "../../docs/preview-platforms";
import NativeExamplePreview from "./NativeExamplePreview";
import { NativePreviewRuntime, useNativePreviewAvailability } from "./runtime";

function Probe({ platform = "android" }: { platform?: PreviewPlatform }) {
  return (
    <NativePreviewRuntime platform={platform}>
      <Fixtures platform={platform} />
    </NativePreviewRuntime>
  );
}

function Fixtures({ platform }: { platform: PreviewPlatform }) {
  const button = useNativePreviewAvailability(platform, "component/button");
  const signIn = useNativePreviewAvailability(
    platform,
    "application/authentication/sign-in",
  );
  return <output>{`Button:${button} SignIn:${signIn}`}</output>;
}

afterEach(() => vi.unstubAllGlobals());

test("requests the same-origin status only on a native tab and enables only an advertised target", async () => {
  const fetch = vi.fn().mockResolvedValue(
    new Response(
      JSON.stringify({
        version: 1,
        platforms: { android: ["component/button"] },
      }),
      { headers: { "content-type": "application/json" } },
    ),
  );
  vi.stubGlobal("fetch", fetch);
  const view = render(<Probe platform="web" />);
  expect(fetch).not.toHaveBeenCalled();
  view.rerender(<Probe />);
  await screen.findByText("Button:available SignIn:unavailable");
  expect(fetch).toHaveBeenCalledWith(
    "/__selfui/native-preview/status",
    expect.objectContaining({ cache: "no-store" }),
  );
  view.rerender(<Probe platform="web" />);
  expect(screen.getByText("Button:unavailable SignIn:unavailable")).toBeVisible();
});

test("does not interpret a successful static HTML fallback as a preview gateway", async () => {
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

test("a Windows or iOS report cannot advertise any other native platform", async () => {
  const report = () =>
    new Response(
      JSON.stringify({
        version: 1,
        platforms: {
          windows: ["component/button"],
          ios: ["application/authentication/sign-in"],
        },
      }),
      { headers: { "content-type": "application/json" } },
    );
  vi.stubGlobal(
    "fetch",
    vi.fn().mockImplementation(async () => report()),
  );
  const view = render(<Probe platform="windows" />);
  await screen.findByText("Button:available SignIn:unavailable");
  view.rerender(<Probe platform="ios" />);
  expect(screen.getByText("Button:checking SignIn:checking")).toBeVisible();
  await screen.findByText("Button:unavailable SignIn:available");
  view.rerender(<Probe platform="macos" />);
  expect(await screen.findByText("Button:unavailable SignIn:unavailable")).toBeVisible();
});

test("shows a pending notice until discovery confirms the target is unavailable", async () => {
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
  expect(screen.getByRole("status")).toHaveTextContent("正在检查原生预览");
  expect(screen.queryByText(/原生预览暂不可用/)).toBeNull();
  finish(Response.json({ version: 1, platforms: {} }));
  expect(
    await screen.findByRole("heading", { name: "Android 原生预览暂不可用" }),
  ).toBeVisible();
});

test("stops checking when the native status request stalls", () => {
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
