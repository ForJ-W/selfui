import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { useCollapseMotion } from "./index";

function Harness({ open, text }: { open: boolean; text: string }) {
  const motion = useCollapseMotion(open, text);
  if (!motion.mounted) return null;
  return (
    <div
      ref={motion.ref}
      className="ui-collapse-motion"
      data-open={motion.open ? "true" : "false"}
      onTransitionEnd={motion.onTransitionEnd}
    >
      <div className="ui-collapse-motion-inner">{motion.value}</div>
    </div>
  );
}

describe("useCollapseMotion", () => {
  it("mounts when opened and unmounts synchronously when zero-motion closes", () => {
    const { rerender } = render(<Harness open={false} text="错误详情" />);
    expect(screen.queryByText("错误详情")).not.toBeInTheDocument();

    rerender(<Harness open text="错误详情" />);
    const content = screen.getByText("错误详情");
    expect(content).toBeInTheDocument();
    expect(content.closest(".ui-collapse-motion")).toHaveAttribute(
      "data-open",
      "true",
    );

    rerender(<Harness open={false} text="" />);
    expect(screen.queryByText("错误详情")).not.toBeInTheDocument();
  });
});
