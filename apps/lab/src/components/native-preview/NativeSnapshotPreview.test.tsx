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

it("switches between light and dark real-device snapshots without redundant footer copy", async () => {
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
  expect(image).toHaveStyle({ aspectRatio: "480 / 280" });

  await user.click(screen.getByRole("button", { name: "深色" }));
  const darkImage = screen.getByRole("img", {
    name: /Windows button 原生实机渲染预览（深色/,
  });
  expect(darkImage).not.toBe(image);
  expect(darkImage).toHaveAttribute("src", "/native-previews/windows/button-dark.png");
  expect(darkImage).toHaveStyle({ aspectRatio: "480 / 280" });

  expect(
    screen.queryByText("离线实机渲染快照，无远端设备依赖"),
  ).not.toBeInTheDocument();
});

it("preserves the selected interactive snapshot state when toggling between light and dark themes", async () => {
  const user = userEvent.setup();
  const dialogVariants: NativeSnapshotVariant[] = [
    {
      id: "default",
      label: "默认",
      theme: "light",
      src: "windows/dialog-light.png",
      width: 480,
      height: 848,
    },
    {
      id: "open",
      label: "展开弹层",
      theme: "light",
      src: "windows/dialog-open-light.png",
      width: 480,
      height: 848,
    },
    {
      id: "dark-default",
      label: "默认",
      theme: "dark",
      src: "windows/dialog-dark.png",
      width: 480,
      height: 848,
    },
    {
      id: "dark-open",
      label: "展开弹层",
      theme: "dark",
      src: "windows/dialog-open-dark.png",
      width: 480,
      height: 848,
    },
  ];
  render(
    <NativeSnapshotPreview
      platform="windows"
      fixture="dialog"
      variants={dialogVariants}
    />,
  );

  await user.click(screen.getByRole("button", { name: "展开弹层" }));
  expect(
    screen.getByRole("img", {
      name: /Windows dialog 原生实机渲染预览（浅色/,
    }),
  ).toHaveAttribute("src", "/native-previews/windows/dialog-open-light.png");

  await user.click(screen.getByRole("button", { name: "深色" }));
  expect(
    screen.getByRole("img", {
      name: /Windows dialog 原生实机渲染预览（深色/,
    }),
  ).toHaveAttribute("src", "/native-previews/windows/dialog-open-dark.png");

  await user.click(screen.getByRole("button", { name: "浅色" }));
  expect(
    screen.getByRole("img", {
      name: /Windows dialog 原生实机渲染预览（浅色/,
    }),
  ).toHaveAttribute("src", "/native-previews/windows/dialog-open-light.png");
});
