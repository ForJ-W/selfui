import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { ChatPreviewControls } from "./ChatPreviewControls";

it("offers a direct multi-file/attachment scene only after the preview frame is ready", () => {
  const command = vi.fn();
  const { rerender } = render(
    <ChatPreviewControls state={null} onCommand={command} />,
  );
  expect(screen.getByRole("button", { name: "多文件与附件" })).toBeDisabled();
  rerender(
    <ChatPreviewControls
      state={{
        scenario: "complete",
        canPause: false,
        paused: false,
        speed: 1,
        dark: false,
      }}
      onCommand={command}
    />,
  );
  fireEvent.click(screen.getByRole("button", { name: "多文件与附件" }));
  expect(command).toHaveBeenCalledExactlyOnceWith({
    action: "select",
    scenario: "files",
  });
});
