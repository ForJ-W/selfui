import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it } from "vitest";
import ApplicationPreviewViewport from "./ApplicationPreviewViewport";
import { previewScrollChannel } from "../applications/preview-scroll";

it("scales the rendered rectangle without changing the actual CSS viewport or reloading the demo", async () => {
  const user = userEvent.setup();
  const { container } = render(
    <ApplicationPreviewViewport src="?lab-preview=auth" title="登录应用预览" />,
  );
  const fit = container.querySelector(".lab-preview-viewport-fit")!;
  Object.defineProperty(fit, "clientWidth", { value: 720 });
  const frame = screen.getByTitle("登录应用预览");
  const devices = screen.getByRole("group", { name: "预览设备" });
  await user.click(within(devices).getByRole("button", { name: "桌面" }));
  expect(frame).toHaveStyle({
    width: "1440px",
    height: "900px",
    transform: "scale(0.5)",
  });
  expect(frame.parentElement).toHaveStyle({ width: "720px", height: "450px" });
  expect(screen.getByText("1440 × 900 CSS px · 显示 50%")).toBeVisible();
  await user.click(within(devices).getByRole("button", { name: "平板" }));
  expect(frame).toHaveStyle({
    width: "768px",
    height: "1024px",
    transform: "scale(0.9375)",
  });
  expect(frame.parentElement).toHaveStyle({ width: "720px", height: "960px" });
  await user.click(within(devices).getByRole("button", { name: "手机" }));
  expect(frame).toHaveStyle({
    width: "390px",
    height: "844px",
    transform: "scale(1)",
  });
  await user.click(within(devices).getByRole("button", { name: "自适应" }));
  expect(frame.style.width).toBe("");
  expect(frame.style.transform).toBe("");
  expect(screen.getByTitle("登录应用预览")).toBe(frame);
  expect(frame).toHaveAttribute("src", "?lab-preview=auth");
});

it("forwards a same-origin iframe wheel message to the host scroll ancestor", () => {
  const { container } = render(
    <div style={{ overflowY: "auto" }}>
      <ApplicationPreviewViewport src="?lab-preview=chat" title="聊天应用预览" />
    </div>,
  );
  const outer = container.firstElementChild as HTMLElement;
  Object.defineProperties(outer, {
    clientHeight: { value: 200 },
    scrollHeight: { value: 1000 },
  });
  const frame = screen.getByTitle("聊天应用预览");
  const child = {} as Window;
  Object.defineProperty(frame, "contentWindow", {
    configurable: true,
    value: child,
  });
  window.dispatchEvent(
    new MessageEvent("message", {
      origin: window.location.origin,
      source: child,
      data: {
        channel: previewScrollChannel,
        type: "scroll",
        deltaX: 0,
        deltaY: 90,
      },
    }),
  );
  expect(outer.scrollTop).toBe(90);
});
