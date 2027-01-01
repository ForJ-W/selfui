import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { usePresence } from "./presence";

function PresenceHarness({
  open,
  value,
  fallbackMs,
}: {
  open: boolean;
  value?: string;
  fallbackMs?: number;
}) {
  const presence = usePresence(open, value, fallbackMs);
  if (!presence.mounted) return null;
  return (
    <div
      ref={presence.ref}
      data-testid="presence-node"
      data-state={presence.state}
      onAnimationEnd={presence.onAnimationEnd}
      onTransitionEnd={presence.onTransitionEnd}
    >
      {presence.value}
    </div>
  );
}

afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe("usePresence", () => {
  it("unmounts synchronously in zero-duration environments (jsdom / reduced motion)", () => {
    const { rerender } = render(<PresenceHarness open value="alpha" />);
    expect(screen.getByTestId("presence-node")).toHaveAttribute("data-state", "open");
    expect(screen.getByTestId("presence-node")).toHaveTextContent("alpha");

    rerender(<PresenceHarness open={false} value={undefined} />);
    expect(screen.queryByTestId("presence-node")).toBeNull();
  });

  it("retains last value during exit animation and unmounts on animationEnd", () => {
    vi.spyOn(window, "getComputedStyle").mockReturnValue({
      animationDuration: "180ms",
      transitionDuration: "0s",
    } as CSSStyleDeclaration);

    const { rerender } = render(<PresenceHarness open value="kept" />);
    rerender(<PresenceHarness open={false} value={undefined} />);

    const node = screen.getByTestId("presence-node");
    expect(node).toHaveAttribute("data-state", "closed");
    expect(node).toHaveTextContent("kept");

    fireEvent.animationEnd(node);
    expect(screen.queryByTestId("presence-node")).toBeNull();
  });

  it("unmounts via fallback timeout when animationEnd never fires", () => {
    vi.useFakeTimers();
    vi.spyOn(window, "getComputedStyle").mockReturnValue({
      animationDuration: "0.2s",
      transitionDuration: "0s",
    } as CSSStyleDeclaration);

    const { rerender } = render(<PresenceHarness open value="timed" fallbackMs={240} />);
    rerender(<PresenceHarness open={false} value={undefined} fallbackMs={240} />);

    expect(screen.getByTestId("presence-node")).toHaveAttribute("data-state", "closed");

    act(() => {
      vi.advanceTimersByTime(260);
    });
    expect(screen.queryByTestId("presence-node")).toBeNull();
  });

  it("cancels exit when re-opened before animation completes", () => {
    vi.useFakeTimers();
    vi.spyOn(window, "getComputedStyle").mockReturnValue({
      animationDuration: "200ms",
      transitionDuration: "0s",
    } as CSSStyleDeclaration);

    const { rerender } = render(<PresenceHarness open value="first" />);
    rerender(<PresenceHarness open={false} value={undefined} />);
    expect(screen.getByTestId("presence-node")).toHaveAttribute("data-state", "closed");

    rerender(<PresenceHarness open value="second" />);
    act(() => {
      vi.advanceTimersByTime(400);
    });
    const node = screen.getByTestId("presence-node");
    expect(node).toHaveAttribute("data-state", "open");
    expect(node).toHaveTextContent("second");
  });
});
