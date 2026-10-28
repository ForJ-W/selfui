import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Avatar, avatarSource } from "./avatar";

describe("avatar", () => {
  it("loads HTTPS pictures without sending the page referrer", () => {
    render(<Avatar name="Feia" src="https://images.example.test/me.png" />);
    expect(screen.getByRole("img", { name: "Feia的头像" })).toHaveAttribute(
      "src",
      "https://images.example.test/me.png",
    );
    expect(screen.getByRole("img")).toHaveAttribute(
      "referrerpolicy",
      "no-referrer",
    );
  });
  it("falls back after a broken image and retries a new picture", () => {
    const { rerender } = render(
      <Avatar name="飞" src="https://images.example.test/broken.png" />,
    );
    fireEvent.error(screen.getByRole("img"));
    expect(screen.getByRole("img")).toHaveTextContent("飞");
    rerender(<Avatar name="飞" src="https://images.example.test/new.png" />);
    expect(screen.getByRole("img")).toHaveAttribute(
      "src",
      "https://images.example.test/new.png",
    );
    rerender(<Avatar name="飞" src="https://images.example.test/broken.png" />);
    expect(screen.getByRole("img")).toHaveAttribute(
      "src",
      "https://images.example.test/broken.png",
    );
  });
  it("uses a complete Unicode character and an empty-name fallback", () => {
    const { rerender } = render(<Avatar name="𠮷野" />);
    expect(screen.getByRole("img")).toHaveTextContent("𠮷");
    rerender(<Avatar name=" " />);
    expect(screen.getByRole("img")).toHaveTextContent("?");
  });
  it.each([
    "javascript:alert(1)",
    "data:image/svg+xml,bad",
    "http://images.example.test/a",
    "//other.test/a",
    "/\\other.test/a",
    "https://user:pass@other.test/a",
    "https://other.test/a\nb",
  ])("rejects unsafe picture %s", (src) => {
    render(<Avatar name="Feia" src={src} />);
    expect(screen.getByRole("img")).not.toHaveAttribute("src");
    expect(screen.getByRole("img")).toHaveTextContent("F");
  });
  it("allows first-party image paths", () => {
    expect(avatarSource("/assets/avatar.png")).toBe("/assets/avatar.png");
  });
});
