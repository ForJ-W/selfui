import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it } from "vitest";
import type { NativeSnapshotVariant } from "../../docs/native-preview-protocol";
import NativeSnapshotPreview from "./NativeSnapshotPreview";

const sampleVariants: NativeSnapshotVariant[] = [
  {
    id: "default",
    label: "浅色默认",
    theme: "light",
    src: "windows/button-light.png",
    width: 480,
    height: 280,
  },
  {
    id: "dark-default",
    label: "深色默认",
    theme: "dark",
    src: "windows/button-dark.png",
    width: 480,
    height: 280,
  },
];

it("switches between light and dark real-device snapshots and renders showcase metadata", async () => {
  const user = userEvent.setup();
  render(
    <NativeSnapshotPreview
      platform="windows"
      fixture="button"
      variants={sampleVariants}
      platformManifest={{
        version: "1.1.28",
        toolkit: "WinUI 3",
        status: "verified",
        download: {
          label: "SelfUI WinUI Showcase",
          format: "WinUI 3 x64",
          href: "https://for.shenmo.club/ui/selfui/releases",
          requirements: "Windows 10 1809+ (x64)",
        },
        fixtures: { button: sampleVariants },
      }}
    />,
  );

  const image = screen.getByRole("img", {
    name: /Windows button 原生实机渲染预览（浅色/,
  });
  expect(image).toHaveAttribute("src", "/native-previews/windows/button-light.png");

  await user.click(screen.getByRole("button", { name: "深色" }));
  expect(
    screen.getByRole("img", { name: /Windows button 原生实机渲染预览（深色/ }),
  ).toHaveAttribute("src", "/native-previews/windows/button-dark.png");

  expect(
    screen.getByRole("link", { name: /下载 SelfUI WinUI Showcase/ }),
  ).toHaveAttribute("href", "https://for.shenmo.club/ui/selfui/releases");
});
