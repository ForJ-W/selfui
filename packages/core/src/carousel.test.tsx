import { describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Carousel, type CarouselItem } from "./index";

const sampleItems: CarouselItem[] = [
  { id: "one", label: "第一页", content: <div>内容一</div> },
  { id: "two", label: "第二页", content: <div>内容二</div> },
  { id: "three", label: "第三页", content: <div>内容三</div> },
];

describe("Carousel", () => {
  it("switches slides via tabs and prev/next controls", async () => {
    const user = userEvent.setup();
    render(<Carousel items={sampleItems} />);

    const tab1 = screen.getByRole("button", { name: "第一页" });
    const tab2 = screen.getByRole("button", { name: "第二页" });
    const tab3 = screen.getByRole("button", { name: "第三页" });

    expect(tab1).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("内容一").closest(".ui-carousel-slide")).toHaveAttribute(
      "data-active",
      "true",
    );

    await user.click(screen.getByRole("button", { name: "下一项" }));
    expect(tab2).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("内容二").closest(".ui-carousel-slide")).toHaveAttribute(
      "data-active",
      "true",
    );

    await user.click(tab3);
    expect(tab3).toHaveAttribute("aria-pressed", "true");

    await user.click(screen.getByRole("button", { name: "下一项" }));
    expect(tab1).toHaveAttribute("aria-pressed", "true");

    await user.click(screen.getByRole("button", { name: "上一项" }));
    expect(tab3).toHaveAttribute("aria-pressed", "true");
  });

  it("supports keyboard arrow, Home, and End navigation", async () => {
    const user = userEvent.setup();
    render(<Carousel items={sampleItems} />);

    const tab1 = screen.getByRole("button", { name: "第一页" });
    const tab2 = screen.getByRole("button", { name: "第二页" });
    const tab3 = screen.getByRole("button", { name: "第三页" });

    tab1.focus();
    await user.keyboard("{ArrowRight}");
    expect(tab2).toHaveAttribute("aria-pressed", "true");
    expect(document.activeElement).toBe(tab2);

    await user.keyboard("{End}");
    expect(tab3).toHaveAttribute("aria-pressed", "true");
    expect(document.activeElement).toBe(tab3);

    await user.keyboard("{Home}");
    expect(tab1).toHaveAttribute("aria-pressed", "true");
    expect(document.activeElement).toBe(tab1);
  });

  it("mounts visited slides lazily when keepMounted is true", async () => {
    const user = userEvent.setup();
    render(<Carousel items={sampleItems} keepMounted />);

    expect(screen.getByText("内容一")).toBeInTheDocument();
    expect(screen.queryByText("内容二")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "第二页" }));
    expect(screen.getByText("内容二")).toBeInTheDocument();
    const slideOne = screen.getByText("内容一").closest(".ui-carousel-slide");
    expect(slideOne).toHaveAttribute("aria-hidden", "true");
    expect(slideOne).toHaveAttribute("inert");
  });

  it("auto-plays and pauses on interaction", () => {
    vi.useFakeTimers();
    try {
      const onActiveIdChange = vi.fn();
      render(
        <Carousel
          items={sampleItems}
          autoPlayMs={2000}
          onActiveIdChange={onActiveIdChange}
        />,
      );

      act(() => {
        vi.advanceTimersByTime(2000);
      });
      expect(onActiveIdChange).toHaveBeenLastCalledWith("two");

      const region = screen.getByRole("region", { name: "轮播展示" });
      fireEvent.mouseEnter(region);
      act(() => {
        vi.advanceTimersByTime(4000);
      });
      expect(onActiveIdChange).toHaveBeenCalledTimes(1);

      fireEvent.mouseLeave(region);
      act(() => {
        vi.advanceTimersByTime(2000);
      });
      expect(onActiveIdChange).toHaveBeenLastCalledWith("three");
    } finally {
      vi.useRealTimers();
    }
  });
});
