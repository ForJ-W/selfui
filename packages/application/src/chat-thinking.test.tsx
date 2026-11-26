import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { ChatThinking } from "./index";

it("shows a single quiet thinking status without task chrome, icons, or a timer", () => {
  const { container } = render(<ChatThinking />);
  const status = screen.getByRole("status");
  expect(status).toHaveClass("sf-chat-thinking");
  expect(status).toHaveTextContent(/^正在思考$/);
  expect(status).toHaveAttribute("aria-live", "polite");
  expect(status).toHaveAttribute("aria-atomic", "true");
  expect(status).not.toHaveAttribute("data-paused");
  expect(status.children).toHaveLength(1);
  expect(
    container.querySelector("svg, button, time, .sf-chat-task-run"),
  ).toBeNull();
});

it("changes the text and motion eligibility for pause without replacing its live region", () => {
  const { rerender } = render(<ChatThinking className="host-status" />);
  const status = screen.getByRole("status");
  const label = status.firstElementChild;
  rerender(<ChatThinking className="host-status" paused />);
  expect(status).toHaveClass("host-status");
  expect(status).toHaveAttribute("data-paused");
  expect(status).toHaveTextContent(/^已暂停思考$/);
  expect(status.firstElementChild).toBe(label);
  rerender(<ChatThinking />);
  expect(status).not.toHaveAttribute("data-paused");
  expect(status).toHaveTextContent(/^正在思考$/);
});

it("supports host-owned localized labels as text rather than generated reasoning", () => {
  const { rerender } = render(
    <ChatThinking label="Thinking" pausedLabel="Paused" />,
  );
  expect(screen.getByRole("status")).toHaveTextContent(/^Thinking$/);
  rerender(<ChatThinking label="Thinking" pausedLabel="Paused" paused />);
  expect(screen.getByRole("status")).toHaveTextContent(/^Paused$/);
});
