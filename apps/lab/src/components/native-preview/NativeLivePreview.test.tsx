import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import {
  nativePreviewPath,
  nativePreviewVideo,
} from "../../docs/native-preview-protocol";
import NativeLivePreview from "./NativeLivePreview";

const lease = { id: "a".repeat(36), accessToken: "b".repeat(64) };
const leaseUrl = `${nativePreviewPath}/sessions/${lease.id}`;

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function stubPreview() {
  const frame = { close: vi.fn() };
  const context = { drawImage: vi.fn(), clearRect: vi.fn() };
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(
    context as unknown as CanvasRenderingContext2D,
  );
  vi.stubGlobal(
    "VideoDecoder",
    class {
      static async isConfigSupported() {
        return { supported: true };
      }
      state = "unconfigured";
      decodeQueueSize = 0;
      constructor(private readonly callbacks: VideoDecoderInit) {}
      configure() {
        this.state = "configured";
      }
      decode() {
        this.callbacks.output(frame as unknown as VideoFrame);
      }
      close() {
        this.state = "closed";
      }
    },
  );
  vi.stubGlobal("EncodedVideoChunk", class {});
  const fetch = vi.fn<typeof globalThis.fetch>(async (path, init) => {
    if (path === `${nativePreviewPath}/sessions`) return Response.json(lease);
    if (path === `${leaseUrl}/stream`) {
      return new Response(
        new ReadableStream<Uint8Array>({
          start(controller) {
            const record = new Uint8Array(14);
            new DataView(record.buffer).setUint32(0, 1);
            record[12] = 1;
            controller.enqueue(record);
            init?.signal?.addEventListener("abort", () => controller.close(), {
              once: true,
            });
          },
        }),
      );
    }
    return new Response(null, { status: 204 });
  });
  vi.stubGlobal("fetch", fetch);
  function inputs() {
    return fetch.mock.calls
      .filter(([path]) => path === `${leaseUrl}/input`)
      .map(([, init]) => JSON.parse(String(init?.body)));
  }
  return { context, fetch, frame, inputs };
}

test("paints and forwards clicks in the inline crop, then releases the original lease", async () => {
  const preview = stubPreview();
  const view = render(
    <NativeLivePreview
      platform="windows"
      target="component/button"
      fixture="button"
    />,
  );
  const canvas = screen.getByLabelText("Windows SelfUI 原生界面");
  expect(canvas).not.toBeVisible();
  expect(screen.getByRole("status")).toHaveTextContent("正在连接原生预览");
  await waitFor(() => expect(canvas).toBeVisible());
  expect(canvas).toHaveAttribute("width", "480");
  expect(canvas).toHaveAttribute("height", "184");
  expect(preview.context.drawImage).toHaveBeenCalledWith(
    preview.frame,
    0,
    96,
    480,
    184,
    0,
    0,
    480,
    184,
  );
  expect(preview.frame.close).toHaveBeenCalledOnce();
  expect(view.container.querySelector("header, iframe, form")).toBeNull();

  vi.spyOn(canvas, "getBoundingClientRect").mockReturnValue(
    new DOMRect(40, 100, 240, 92),
  );
  for (const type of ["pointerdown", "pointerup"]) {
    fireEvent(
      canvas,
      Object.assign(
        new MouseEvent(type, { bubbles: true, clientX: 100, clientY: 114 }),
        {
          pointerId: 1,
          isPrimary: true,
        },
      ),
    );
  }
  await waitFor(() =>
    expect(preview.inputs()).toEqual([
      {
        type: "pointer",
        phase: "down",
        x: 0.25,
        y: 124 / nativePreviewVideo.height,
      },
      {
        type: "pointer",
        phase: "up",
        x: 0.25,
        y: 124 / nativePreviewVideo.height,
      },
    ]),
  );

  view.unmount();
  expect(preview.fetch).toHaveBeenCalledWith(
    leaseUrl,
    expect.objectContaining({ method: "DELETE", keepalive: true }),
  );
});

test("keeps the complete dialog frame and the demo text input", async () => {
  const preview = stubPreview();
  render(
    <NativeLivePreview
      platform="android"
      target="component/secret-dialog"
      fixture="secret-dialog"
    />,
  );
  const canvas = screen.getByLabelText("Android SelfUI 原生界面");
  const input = await screen.findByRole("textbox", {
    name: "发送到 Android 的演示文本",
  });
  expect(canvas).toHaveAttribute("height", String(nativePreviewVideo.height));
  expect(preview.context.drawImage).toHaveBeenCalledWith(
    preview.frame,
    0,
    0,
    480,
    848,
    0,
    0,
    480,
    848,
  );
  fireEvent.change(input, { target: { value: "演示备注" } });
  fireEvent.click(screen.getByRole("button", { name: "发送文本" }));
  await waitFor(() =>
    expect(preview.inputs()).toEqual([{ type: "text", text: "演示备注" }]),
  );
});

test("shows connection errors inline and allows retry without a blank canvas", async () => {
  const preview = stubPreview();
  preview.fetch.mockResolvedValueOnce(
    Response.json({ error: "运行器忙，请重试。" }, { status: 503 }),
  );
  render(
    <NativeLivePreview
      platform="windows"
      target="component/button"
      fixture="button"
    />,
  );
  await screen.findByText("运行器忙，请重试。");
  const canvas = screen.getByLabelText("Windows SelfUI 原生界面");
  expect(canvas).not.toBeVisible();
  fireEvent.click(screen.getByRole("button", { name: "重新连接" }));
  await waitFor(() => expect(canvas).toBeVisible());
});
