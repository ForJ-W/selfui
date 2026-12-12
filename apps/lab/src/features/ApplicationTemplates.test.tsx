import { render, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  ApplicationTemplatePreview,
  applicationTemplateCatalog,
} from "./ApplicationTemplates";

describe("application canvas templates", () => {
  it.each(applicationTemplateCatalog)(
    "renders $label as a non-empty template",
    async (template) => {
      const view = render(
        <ApplicationTemplatePreview
          id={template.id}
          title={template.defaultTitle}
          description={template.defaultDescription}
          items={template.defaultItems ?? ""}
          actionLabel={template.defaultActionLabel ?? "继续"}
          showAction={template.defaultShowAction ?? false}
          tone="neutral"
          variant="primary"
          onAction={vi.fn()}
        />,
      );

      if (template.id === "chat-workspace") {
        expect(
          await within(view.container).findByRole(
            "region",
            { name: "SelfUI Chat" },
            { timeout: 10000 },
          ),
        ).toBeInTheDocument();
      }
      expect(view.container.innerHTML, template.id).not.toBe("");
      view.unmount();
    },
  );
});
