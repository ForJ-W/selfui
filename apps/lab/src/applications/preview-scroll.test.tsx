import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
  findScrollableAncestor,
  hasScrollContainment,
  previewScrollChannel,
  readPreviewScrollMessage,
  scrollPreviewAncestor,
} from "./preview-scroll";

describe("preview scroll bridge", () => {
  it("accepts only valid bounded scroll messages", () => {
    expect(
      readPreviewScrollMessage({
        channel: previewScrollChannel,
        type: "scroll",
        deltaX: 12,
        deltaY: 8000,
      }),
    ).toEqual({ deltaX: 12, deltaY: 5000 });
    expect(
      readPreviewScrollMessage({
        channel: previewScrollChannel,
        type: "scroll",
        deltaX: Number.NaN,
        deltaY: 1,
      }),
    ).toBeNull();
    expect(readPreviewScrollMessage({ type: "scroll", deltaY: 1 })).toBeNull();
  });

  it("does not forward deliberate containment", () => {
    const { getByTestId } = render(
      <div style={{ overscrollBehavior: "contain" }}>
        <span data-testid="contained" />
      </div>,
    );
    expect(hasScrollContainment(getByTestId("contained"))).toBe(true);
  });

  it("finds the nearest local scroller only while it can still consume the delta", () => {
    const { getByTestId } = render(
      <div data-testid="outer" style={{ overflowY: "auto" }}>
        <div data-testid="inner" style={{ overflowY: "auto" }}>
          <span data-testid="target" />
        </div>
      </div>,
    );
    const outer = getByTestId("outer");
    const inner = getByTestId("inner");
    Object.defineProperties(outer, {
      clientHeight: { value: 200 },
      scrollHeight: { value: 1000 },
    });
    Object.defineProperties(inner, {
      clientHeight: { value: 200 },
      scrollHeight: { value: 400 },
    });
    inner.scrollTop = 100;
    expect(findScrollableAncestor(getByTestId("target"), 0, 120)).toBe(inner);
    inner.scrollTop = 200;
    expect(findScrollableAncestor(getByTestId("target"), 0, 120)).toBe(outer);
    inner.scrollTop = 0;
    expect(findScrollableAncestor(getByTestId("target"), 0, -120)).toBeNull();
  });

  it("consumes the nearest ancestor first and carries the remaining delta outward", () => {
    const { getByTestId } = render(
      <div data-testid="outer" style={{ overflowY: "auto" }}>
        <div data-testid="inner" style={{ overflowY: "auto" }}>
          <span data-testid="start" />
        </div>
      </div>,
    );
    const outer = getByTestId("outer");
    const inner = getByTestId("inner");
    Object.defineProperties(outer, {
      clientHeight: { value: 200 },
      scrollHeight: { value: 1000 },
    });
    Object.defineProperties(inner, {
      clientHeight: { value: 200 },
      scrollHeight: { value: 400 },
    });
    inner.scrollTop = 150;
    expect(
      scrollPreviewAncestor(getByTestId("start"), 0, 300),
    ).toBe(true);
    expect(inner.scrollTop).toBe(200);
    expect(outer.scrollTop).toBe(250);
  });
});
