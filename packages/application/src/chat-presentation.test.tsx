import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ChatActivity, ChatCommandOutput, ChatPage, ChatToolCall } from "./index";

const activity = readFileSync(
  resolve("packages/application/src/chat-activity.css"),
  "utf8",
);
const toolMotion = readFileSync(
  resolve("packages/application/src/chat-tool-motion.css"),
  "utf8",
);
const agent = readFileSync(
  resolve("packages/application/src/chat-agent.css"),
  "utf8",
);
const attachments = readFileSync(
  resolve("packages/application/src/chat-attachments.css"),
  "utf8",
);
const composer = readFileSync(
  resolve("packages/application/src/chat-composer.css"),
  "utf8",
);
const sidebar = readFileSync(
  resolve("packages/application/src/chat-conversation-sidebar.css"),
  "utf8",
);
const chat = readFileSync(resolve("packages/application/src/chat.css"), "utf8");
const parts = readFileSync(
  resolve("packages/application/src/chat-parts.css"),
  "utf8",
);
const interaction = readFileSync(
  resolve("packages/application/src/chat-composer-interaction.css"),
  "utf8",
);
const actionMenus = readFileSync(
  resolve("packages/application/src/chat-action-menu.css"),
  "utf8",
);
const compactQuery = "@container sf-chat (width < 600px)";
const messageActionsStart = agent.indexOf(
  '.sf-chat-page[data-appearance="agent"] .sf-chat-message-actions {',
);
const compactMessageActionsStart = agent.indexOf(
  compactQuery,
  messageActionsStart,
);
const wideMessageActions = agent.slice(
  messageActionsStart,
  compactMessageActionsStart,
);
const narrowMessageActions = agent.slice(
  compactMessageActionsStart,
  agent.indexOf(compactQuery, compactMessageActionsStart + compactQuery.length),
);
const wideActivity = activity.slice(0, activity.indexOf(compactQuery));
const narrowActivity = activity.slice(
  activity.indexOf(compactQuery),
  activity.indexOf(".sf-chat-spinner {"),
);
const rhythm = agent.slice(agent.indexOf("/* Set rhythm"));
const wideRhythm = rhythm.slice(0, rhythm.indexOf(compactQuery));
const narrowRhythm = rhythm.slice(rhythm.indexOf(compactQuery));

// Stylesheet contract tests, not a substitute for browser geometry or screenshots.
const normalized = (text: string) => text.trim().replace(/\s+/g, " ");
function rules(css: string) {
  return Array.from(
    css.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/([^{}]+)\{([^{}]*)\}/g),
    ([, selector, body]) => ({
      selector: normalized(selector),
      declarations: Object.fromEntries(
        Array.from(
          body.matchAll(/([\w-]+)\s*:\s*([^;]+);/g),
          ([, property, value]) => [property, normalized(value)],
        ),
      ),
    }),
  );
}
function declarations(css: string, selector: string) {
  return Object.assign(
    {},
    ...rules(css)
      .filter((rule) => rule.selector === normalized(selector))
      .map((rule) => rule.declarations),
  );
}

describe("shared chat presentation contracts", () => {
  it("keeps the thinking status compact and readable without motion or task chrome", () => {
    const thinking = parts.slice(
      parts.indexOf(".sf-chat-thinking {"),
      parts.indexOf(".sf-chat-run-notice {"),
    );
    const [base, motion] = thinking.split(
      "@media (prefers-reduced-motion: no-preference) and (forced-colors: none)",
    );
    expect(declarations(base, ".sf-chat-thinking")).toMatchObject({
      "--sf-chat-thinking-ink": "color-mix(in srgb, var(--ink) 40%, var(--surface))",
      "min-height": "22px",
      margin: "0",
      padding: "0",
      color: "var(--sf-chat-thinking-ink)",
      "font-size": "14px",
      "font-weight": "400",
      "line-height": "22px",
    });
    expect(base).not.toMatch(/animation|transparent/);
    expect(
      declarations(
        motion,
        ':root:not([data-motion="off"]) .sf-chat-thinking:not([data-paused]) .sf-chat-thinking-label',
      ),
    ).toMatchObject({
      "background-size": "250% 100%",
      "background-clip": "text",
      animation: "sf-chat-thinking-sweep 2s linear infinite",
      "animation-play-state": "var(--sf-tool-play, running)",
    });
  });

  it("shrinks only Chat's portaled action menus while preserving touch targets", () => {
    const [desktop, touch] = actionMenus.split(
      "@media (max-width: 767px), (pointer: coarse)",
    );
    expect(declarations(desktop, ".ui-menu.sf-chat-action-menu")).toMatchObject({
      width: "max-content",
      "min-width": "140px",
      "max-width": "min(280px, calc(100vw - 24px))",
      padding: "4px",
      "border-radius": "8px",
      "overflow-y": "auto",
    });
    expect(
      declarations(desktop, ".ui-menu.sf-chat-action-menu")["max-height"],
    ).toContain("--radix-dropdown-menu-content-available-height");
    expect(
      declarations(desktop, ".sf-chat-action-menu .ui-menu-item"),
    ).toMatchObject({
      gap: "8px",
      "min-height": "28px",
      padding: "4px 8px",
      "font-size": "13px",
      "line-height": "18px",
    });
    expect(
      declarations(desktop, ".sf-chat-action-menu .ui-menu-item svg"),
    ).toMatchObject({
      width: "14px",
      height: "14px",
      flex: "none",
    });
    expect(
      declarations(desktop, ".sf-chat-action-menu .ui-menu-submenu > span"),
    ).toMatchObject({
      "min-width": "0",
      "text-overflow": "ellipsis",
      "white-space": "nowrap",
    });
    expect(
      declarations(desktop, ".sf-chat-action-menu .ui-menu-separator"),
    ).toMatchObject({
      margin: "3px 4px",
    });
    expect(
      declarations(touch, ".sf-chat-action-menu .ui-menu-item"),
    ).toMatchObject({
      "min-height": "44px",
      padding: "8px 10px",
    });
    expect(
      rules(actionMenus).every((rule) =>
        rule.selector.includes(".sf-chat-action-menu"),
      ),
    ).toBe(true);
  });

  it("animates session swaps and history disclosures without trapping hidden focus", () => {
    expect(declarations(chat, ".sf-chat-page-transition")).toMatchObject({
      display: "flex",
      "flex-direction": "column",
      "min-height": "0",
    });
    expect(
      declarations(chat, ".sf-chat-page[data-sidebar]")["transition"],
    ).toContain("grid-template-columns var(--motion-base)");
    expect(
      declarations(
        chat,
        ".sf-chat-page[data-sidebar-collapsed] > .sf-chat-page-sidebar",
      ),
    ).toMatchObject({
      opacity: "0",
      visibility: "hidden",
      "pointer-events": "none",
    });
    expect(
      declarations(parts, ".sf-chat-session-group-content")["transition"],
    ).toContain("grid-template-rows var(--motion-base)");
    expect(
      declarations(parts, ".sf-chat-session-group-content[data-collapsed]"),
    ).toMatchObject({
      "grid-template-rows": "0fr",
      opacity: "0",
      visibility: "hidden",
      "pointer-events": "none",
    });
    expect(
      declarations(parts, ".sf-chat-session-group-chevron")["transition"],
    ).toContain("transform var(--motion-fast)");
  });

  it("inherits the shared SelfUI font stack in agent appearance", () => {
    const page = '.sf-chat-page[data-appearance="agent"]';
    const pageRule = declarations(agent, page);
    expect(pageRule["font-family"]).toBe("var(--font-sans)");
    expect(pageRule).not.toHaveProperty("--font-sans");
  });

  it("leaves responsive space below the docked agent composer, not the centered welcome composer", () => {
    const page = '.sf-chat-page[data-appearance="agent"]';
    const stack = ".sf-chat-compose-stack";
    const compactStart = agent.indexOf(compactQuery);
    const wide = agent.slice(0, compactStart);
    const narrow = agent.slice(
      compactStart,
      agent.indexOf("\n}", compactStart),
    );
    expect(declarations(wide, `${page} ${stack}`)).toMatchObject({
      "--sf-chat-composer-bottom-gap": "24px",
      padding:
        "2px 0 max(var(--sf-chat-composer-bottom-gap), env(safe-area-inset-bottom))",
    });
    expect(declarations(narrow, `${page} ${stack}`)).toMatchObject({
      "--sf-chat-composer-bottom-gap": "16px",
    });
    expect(declarations(wide, `${page} .sf-chat-home ${stack}`)).toMatchObject({
      "--sf-chat-composer-bottom-gap": "10px",
    });
  });

  it("uses a distinct raised surface and moves controls below the prompt when expanded", () => {
    const page = '.sf-chat-page[data-appearance="agent"]';
    expect(declarations(agent, page)["--surface"]).toBe("#fff");
    expect(
      declarations(agent, `${page}[data-theme="dark"]`)[
        "--sf-chat-composer-surface"
      ],
    ).toBe("#282828");
    expect(
      declarations(
        composer,
        `:where(${page}) .sf-chat-composer, .sf-chat-composer[data-layout]`,
      ),
    ).toMatchObject({
      background: "var(--sf-chat-composer-surface, var(--surface))",
      "border-radius": "22px",
    });
    expect(
      declarations(composer, '.sf-chat-composer[data-layout="compact"]')[
        "border-radius"
      ],
    ).toBe("999px");
    expect(
      declarations(
        composer,
        '.sf-chat-composer[data-layout="expanded"], .sf-chat-composer[data-layout="panel"]',
      )["grid-template-areas"],
    ).toBe(
      '"references references references" "attachments attachments attachments" "prompt prompt prompt" "leading options trailing"',
    );
    expect(
      declarations(composer, ".sf-chat-composer-reference"),
    ).toMatchObject({
      "border-radius": "999px",
      "min-height": "28px",
    });
    expect(
      declarations(composer, '.sf-chat-composer[data-layout="panel"]'),
    ).toMatchObject({
      "border-radius": "24px",
      padding: "var(--sf-chat-composer-panel-inset)",
    });
    expect(
      declarations(
        composer,
        '.sf-chat-composer[data-layout="panel"] .sf-chat-prompt',
      )["min-height"],
    ).toBe("44px");
    expect(
      declarations(
        composer,
        ".sf-chat-composer[data-layout] .sf-chat-composer-options",
      )["justify-self"],
    ).toBe("end");
    expect(
      declarations(composer, ".ui-menu.sf-chat-composer-model-menu"),
    ).toMatchObject({
      "inline-size": "min(254px, calc(100vw - 24px))",
      "max-block-size":
        "min( 390px, var(--radix-dropdown-menu-content-available-height, calc(100dvh - 24px)) )",
      overflow: "hidden",
    });
    expect(
      declarations(composer, ".sf-chat-composer-model-speed-tooltip"),
    ).toMatchObject({
      position: "fixed",
      "z-index": "90",
      "max-width": "min(190px, calc(100vw - 16px))",
      "pointer-events": "none",
      visibility: "hidden",
    });
    expect(
      declarations(
        composer,
        ".sf-chat-composer-model-speed-tooltip[data-ready]",
      ),
    ).toMatchObject({ visibility: "visible" });
    expect(
      declarations(composer, ".sf-chat-composer-model-trigger.ui-button"),
    ).toMatchObject({
      "max-width": "min(100%, 256px)",
      height: "30px",
      "border-radius": "8px",
      background: "transparent",
    });
    expect(
      declarations(
        composer,
        ".sf-chat-composer-model-trigger.ui-button:is( :hover:not(:disabled), :focus-visible )",
      ),
    ).toMatchObject({ background: "transparent" });
    expect(
      declarations(composer, ".sf-chat-composer-model-trigger-content"),
    ).toMatchObject({
      display: "inline-flex",
      gap: "4px",
      "white-space": "nowrap",
    });
    expect(
      declarations(composer, ".sf-chat-composer-model-panel-body")["padding"],
    ).toBe("4px 4px 12px");
    expect(
      declarations(
        composer,
        '.sf-chat-composer-model-viewport[data-view="slider"]',
      ),
    ).toMatchObject({ "min-height": "0" });
    expect(
      declarations(composer, ".sf-chat-composer-model-viewport")["overflow"],
    ).toBe("visible");
    expect(
      declarations(
        composer,
        '.sf-chat-composer-model-viewport[data-view="slider"] > .sf-chat-composer-model-panel[data-active="true"]',
      )["position"],
    ).toBe("relative");
    expect(
      declarations(composer, ".sf-chat-composer-model-slider-fill")[
        "background"
      ],
    ).toBe("var(--accent, #1688ff)");
    expect(
      declarations(composer, ".sf-chat-composer-model-slider-fill"),
    ).toHaveProperty("transition", "width var(--motion-fast) var(--ease-out)");
    expect(
      declarations(composer, ".sf-chat-composer-model-slider-ticks"),
    ).toMatchObject({ "inset-block": "0", "inset-inline": "6px" });
    expect(
      declarations(composer, ".sf-chat-composer-model-slider-thumb"),
    ).toMatchObject({
      left: "var(--sf-chat-composer-effort-progress, 0%)",
      transition: "left var(--motion-fast) var(--ease-out)",
    });
  });

  it("keeps command rows and the shell transcript compact and Codex-aligned", () => {
    expect(
      declarations(
        wideActivity,
        ".sf-chat-task-run > .sf-chat-disclosure-body > .sf-chat-disclosure-body-content",
      )["gap"],
    ).toBe("4px");
    expect(
      declarations(
        narrowActivity,
        ".sf-chat-task-run > .sf-chat-disclosure-body > .sf-chat-disclosure-body-content",
      )["gap"],
    ).toBe("4px");
    expect(
      declarations(
        narrowActivity,
        ".sf-chat-execution-group > .sf-chat-disclosure",
      ),
    ).toMatchObject({
      "min-height": "28px",
      "padding-block": "2px",
    });
    expect(
      declarations(
        narrowActivity,
        ".sf-chat-task-run .sf-chat-tool > .sf-chat-disclosure",
      ),
    ).toMatchObject({
      "min-height": "28px",
      "padding-block": "2px",
    });
    expect(
      declarations(
        wideActivity,
        ".sf-chat-execution-group .sf-chat-tool > .sf-chat-disclosure",
      ),
    ).toMatchObject({
      "min-height": "22px",
      "font-size": "14px",
      "line-height": "1.4",
    });
    expect(
      declarations(
        wideActivity,
        ".sf-chat-execution-group > .sf-chat-disclosure-body > .sf-chat-disclosure-body-content",
      ),
    ).toMatchObject({
      gap: "0",
      "margin-inline-start": "8px",
      "padding-inline-start": "15px",
    });
    expect(
      declarations(
        wideActivity,
        ".sf-chat-execution-group .sf-chat-tool > .sf-chat-disclosure-body > .sf-chat-disclosure-body-content",
      )["margin-inline-start"],
    ).toBe("24px");
    expect(declarations(wideActivity, ".sf-chat-disclosure")).toMatchObject({
      "--sf-tool-size": "16px",
      "--sf-tool-line": "22px",
    });
    expect(declarations(activity, ".sf-chat-tool-icon")).toMatchObject({
      "place-items": "center",
      height: "var(--sf-tool-line, 22px)",
    });
    expect(declarations(activity, ".sf-chat-tool-icon > svg")).toMatchObject({
      width: "var(--sf-tool-size, 16px)",
      height: "var(--sf-tool-size, 16px)",
    });
    expect(declarations(activity, ":is(.sf-chat-tool, .sf-chat-execution-group) > .sf-chat-disclosure")).toMatchObject({
      "align-items": "flex-start",
    });
    for (const label of [".sf-chat-disclosure-label", ".sf-chat-disclosure-label > .sf-chat-command-name"]) {
      expect(declarations(activity, label)).toMatchObject({
        "line-height": "var(--sf-tool-line)",
      });
    }
    expect(declarations(activity, ".sf-chat-command")).toMatchObject({
      "border-radius": "8px",
    });
    expect(declarations(activity, ".sf-chat-command-heading")).toMatchObject({
      "min-height": "28px",
      padding: "4px 8px",
      "font-size": "14px",
    });
    expect(
      declarations(activity, ".sf-chat-command-line-toggle > code")["font"],
    ).toBe("13px/1.55 var(--font-mono)");
    const viewport = declarations(activity, ".sf-chat-command-scroll");
    expect(viewport).not.toHaveProperty("mask-image");
    expect(viewport).not.toHaveProperty("-webkit-mask-image");
  });

  it("fits the seven-line Shell result and limits long logs on the scrollable viewport", () => {
    const output = "RUN suite\n✓ one\n✓ two\n✓ three\n✓ four\n\n4 passed";
    const view = render(
      <ChatCommandOutput command="pnpm test" output={output} exitCode={0} />,
    );
    const viewport = view.getByLabelText("命令和输出文本");
    const frame = ".sf-chat-command-scroll";
    const scroller = `${frame} > .ui-scroll-area-viewport`;
    expect(viewport.matches(scroller)).toBe(true);
    expect(viewport).toHaveAttribute("data-scroll-axis", "both");
    expect(viewport.querySelector("pre")?.textContent).toBe(output);
    expect(viewport.parentElement).not.toContainElement(view.getByText("成功"));

    const [desktop, narrow] = activity
      .slice(activity.indexOf(".sf-chat-command-output-wrap {"))
      .split(compactQuery);
    for (const [css, leading] of [[desktop, "1.6em"], [narrow, "1.7em"]]) {
      const shell = declarations(css, frame);
      // The overflow-hidden frame is not the viewport that receives scroll input.
      expect(shell).not.toHaveProperty("max-height");
      expect(shell["--sf-shell-line"]).toBe(leading);
      expect(Number(shell["--sf-shell-rows"])).toBeGreaterThanOrEqual(
        output.split("\n").length,
      );
    }
    expect(declarations(desktop, scroller)).toMatchObject({
      height: "auto",
      "max-height": "calc(var(--sf-shell-rows) * var(--sf-shell-line))",
      font: "500 13px/var(--sf-shell-line) var(--font-mono)",
    });
    expect(declarations(desktop, ".sf-chat-command pre")).toMatchObject({
      font: "inherit",
      padding: "0 8px",
    });
  });

  it("puts Shell status beside the last output line without a separate footer or overlay", () => {
    const [desktop, narrow] = activity
      .slice(activity.indexOf(".sf-chat-command-output-wrap {"))
      .split(compactQuery);
    expect(declarations(desktop, ".sf-chat-command-output-wrap")).toMatchObject({
      display: "grid",
      "grid-template-columns": "minmax(0, 1fr) auto auto",
      "align-items": "end",
      "padding-block": "4px",
      "min-height": "26px",
    });
    expect(declarations(narrow, ".sf-chat-command-output-wrap")).toMatchObject({
      "min-height": "34px", // Fit the 32px touch copy control, not an empty status row.
    });
    expect(declarations(desktop, ".sf-chat-command-scroll")).toMatchObject({
      "grid-area": "1 / 1",
      "min-width": "0",
    });
    expect(
      declarations(desktop, ".sf-chat-command-output-actions"),
    ).toMatchObject({
      "grid-area": "1 / 2",
      "align-self": "start",
      "margin-inline-end": "8px",
    });
    expect(
      declarations(desktop, ".sf-chat-command-output-actions"),
    ).not.toHaveProperty("position");
    expect(declarations(desktop, ".sf-chat-exit")).toMatchObject({
      "grid-area": "1 / 3",
      "align-self": "end",
      padding: "0 8px 0 0",
      "line-height": "calc(13px * 1.6)",
      "white-space": "nowrap",
    });
    expect(declarations(desktop, ".sf-chat-exit")).not.toHaveProperty("position");
    expect(declarations(narrow, ".sf-chat-exit")["line-height"]).toBe(
      "calc(13px * 1.7)",
    );
    expect(declarations(narrow, ".sf-chat-exit")).not.toHaveProperty("min-height");
    expect(declarations(narrow, ".sf-chat-exit").padding).toBeUndefined();
    expect(
      declarations(
        desktop,
        '.sf-chat-exit:is([data-status="running"], [data-status="waiting"])',
      ),
    ).toMatchObject({ padding: "0" });
  });

  it("animates only live tool parts when motion and colors permit, and supports pause", () => {
    const media = "@media (prefers-reduced-motion: no-preference) and (forced-colors: none)";
    const [base, enabled] = toolMotion.split(media);
    expect(enabled).toBeDefined();
    expect(base).not.toContain("animation:");
    expect(declarations(base, '.sf-chat-page[data-paused="true"], .sf-chat-disclosure-body[data-state="closed"]')).toMatchObject({
      "--sf-tool-play": "paused",
    });
    const animated = rules(enabled).filter((rule) => rule.declarations.animation);
    const selectors = animated.map((rule) => rule.selector).join("\n");
    expect(selectors).toContain(".sf-chat-disclosure[data-live] > .sf-chat-disclosure-label");
    expect(selectors).toContain('.sf-chat-command[data-status="running"]');
    expect(selectors).toContain(".sf-chat-turning-page");
    expect(selectors).toContain(".sf-chat-terminal-lines");
    for (const rule of animated) {
      expect(rule.selector).toContain(':root:not([data-motion="off"])');
      expect(rule.selector).toMatch(/\[data-(?:live|active)\]|sf-chat-command-delta/);
      expect(rule.declarations["animation-play-state"]).toBe("var(--sf-tool-play, running)");
    }
  });

  it("reveals historical reply footers on hover while keeping timestamps aligned", () => {
    expect(
      declarations(
        agent,
        '.sf-chat-page[data-appearance="agent"] .sf-chat-request .sf-chat-message-actions',
      ),
    ).toMatchObject({ opacity: "0", "pointer-events": "none" });
    expect(
      declarations(
        agent,
        '.sf-chat-page[data-appearance="agent"] .sf-chat-request:is(:hover, :focus-within) .sf-chat-message-actions',
      ),
    ).toMatchObject({ opacity: "1", "pointer-events": "auto" });
    expect(
      declarations(
        agent,
        '.sf-chat-page[data-appearance="agent"] .sf-chat-reply .sf-chat-message-actions[data-reveal="hover"]',
      ),
    ).toMatchObject({ opacity: "0", "pointer-events": "none" });
    expect(
      declarations(
        agent,
        '.sf-chat-page[data-appearance="agent"] .sf-chat-reply:is(:hover, :focus-within, :has([data-state="open"])) .sf-chat-message-actions[data-reveal="hover"]',
      ),
    ).toMatchObject({ opacity: "1", "pointer-events": "auto" });
    expect(
      declarations(
        wideMessageActions,
        '.sf-chat-page[data-appearance="agent"] .sf-chat-message-time',
      ),
    ).toMatchObject({
      "min-height": "24px",
      "font-size": "11px",
      "line-height": "18px",
    });
  });

  it("keeps message action geometry square and identical across breakpoints", () => {
    const actionButton =
      '.sf-chat-page[data-appearance="agent"] .sf-chat-message-actions .ui-button-icon';
    const copyWrapper =
      '.sf-chat-page[data-appearance="agent"] .sf-chat-message-actions .ui-copy-wrap[data-display="action"]';

    expect(declarations(wideMessageActions, actionButton)).toMatchObject({
      width: "24px",
      "min-width": "24px",
      height: "24px",
      "min-height": "24px",
      padding: "0",
      flex: "0 0 24px",
      "aspect-ratio": "1",
    });
    expect(declarations(wideMessageActions, copyWrapper)).toMatchObject({
      width: "24px",
      "min-width": "24px",
      height: "24px",
      flex: "0 0 24px",
    });
    expect(declarations(narrowMessageActions, actionButton)).toMatchObject({
      width: "28px",
      "min-width": "28px",
      height: "28px",
      "min-height": "28px",
      "flex-basis": "28px",
    });
    expect(declarations(narrowMessageActions, copyWrapper)).toMatchObject({
      width: "28px",
      "min-width": "28px",
      height: "28px",
      "flex-basis": "28px",
    });
    expect(declarations(agent, `${copyWrapper} .ui-button-icon`)).toMatchObject({
      width: "100%",
      "min-width": "100%",
      height: "100%",
      "min-height": "100%",
      flex: "1 1 auto",
    });
    expect(declarations(agent, ".sf-chat-request")).toMatchObject({
      gap: "4px",
    });
    expect(
      declarations(
        agent,
        '.sf-chat-page[data-appearance="agent"] .sf-chat-request .sf-chat-message-actions',
      ),
    ).toMatchObject({
      "margin-inline": "4px",
      "margin-top": "0",
    });
    expect(
      declarations(
        agent,
        '.sf-chat-page[data-appearance="agent"] .sf-chat-reply .sf-chat-message-actions',
      ),
    ).toMatchObject({
      "justify-content": "flex-start",
      transform: "translateX(-4px)",
    });
    expect(
      declarations(
        agent,
        '.sf-chat-page[data-appearance="agent"] .sf-chat-request-time',
      ),
    ).toMatchObject({ "margin-inline-end": "6px" });
    expect(
      declarations(
        narrowMessageActions,
        '.sf-chat-page[data-appearance="agent"] .sf-chat-message-time',
      ),
    ).toMatchObject({ "min-height": "28px" });
  });

  it("scopes the compact rail width and queue overlap to the composed chat variants", () => {
    expect(
      declarations(
        sidebar,
        ".sf-chat-page:has(> .sf-chat-page-sidebar > .sf-chat-conversation-sidebar)",
      ),
    ).toMatchObject({
      "--sf-chat-sidebar-width": "300px",
    });
    const stack = '.sf-chat-compose-stack[data-composer-layout="panel"]';
    expect(
      declarations(agent, `.sf-chat-page[data-appearance="agent"] ${stack}`),
    ).toMatchObject({
      "--sf-chat-composer-max-width": "46rem",
    });
    expect(
      declarations(
        interaction,
        `${stack} > .sf-chat-compose-queue:has(> .sf-chat-queue[data-layout="dock"])`,
      ),
    ).toMatchObject({
      "--sf-chat-queue-underlap": "14px",
      "margin-inline": "14px",
      "margin-block-end": "calc(-1 * var(--sf-chat-queue-underlap))",
    });
    expect(
      declarations(interaction, '.sf-chat-queue[data-layout="dock"]')[
        "padding-block-end"
      ],
    ).toBe("var(--sf-chat-queue-underlap, 0px)");
  });

  it("keeps the attachment menu content-sized instead of using the generic menu width", () => {
    expect(
      declarations(composer, ".ui-menu.sf-chat-composer-attachments-menu"),
    ).toMatchObject({
      "inline-size": "max-content",
      "min-inline-size": "112px",
      "max-inline-size": "min(240px, calc(100vw - 24px))",
    });
    expect(
      declarations(
        composer,
        ".sf-chat-composer-attachments-menu .ui-menu-item",
      ),
    ).toMatchObject({
      gap: "8px",
      "padding-inline": "10px",
    });
  });

  it("gives the permissions menu room for wrapped Codex-style option descriptions", () => {
    expect(
      declarations(composer, ".ui-menu.sf-chat-permissions-menu"),
    ).toMatchObject({
      "inline-size": "min(21rem, calc(100vw - 24px))",
      "min-inline-size": "min(18rem, calc(100vw - 24px))",
    });
    expect(
      declarations(composer, ".sf-chat-permissions-menu .ui-menu-item"),
    ).toMatchObject({
      "align-items": "flex-start",
      "min-height": "54px",
      padding: "8px 10px",
    });
    expect(
      declarations(
        composer,
        ".sf-chat-permissions-menu .ui-menu-item-description",
      ),
    ).toMatchObject({
      overflow: "visible",
      "white-space": "normal",
    });
  });

  it("renders inline message edits as the compact Codex card", () => {
    expect(declarations(interaction, ".sf-chat-inline-edit")).toMatchObject({
      display: "flex",
      width: "100%",
      padding: "1px",
      "border-radius": "24px",
      background: "color-mix(in srgb, var(--ink) 5%, transparent)",
    });
    expect(
      declarations(
        interaction,
        ".sf-chat-inline-edit-editor .ui-textarea.ui-input",
      ),
    ).toMatchObject({
      width: "100%",
      "min-height": "56px",
      padding: "0",
      border: "0",
      background: "transparent",
      resize: "none",
      "field-sizing": "content",
    });
    expect(
      declarations(interaction, ".sf-chat-inline-edit-actions"),
    ).toMatchObject({
      display: "flex",
      "justify-content": "flex-end",
      gap: "6px",
      padding: "0 12px 12px",
    });
  });

  it("keeps the agent shell and conversation rail on current Codex metrics", () => {
    expect(
      declarations(agent, '.sf-chat-page[data-appearance="agent"]'),
    ).toMatchObject({ "--sf-chat-reading-width": "48rem" });
    expect(
      declarations(
        agent.slice(0, agent.indexOf(compactQuery)),
        '.sf-chat-page[data-appearance="agent"] .sf-chat-header',
      ),
    ).toMatchObject({ "min-height": "46px" });
    expect(
      declarations(sidebar, ".sf-chat-conversation-sidebar"),
    ).toMatchObject({ padding: "0 8px 8px" });
    expect(
      declarations(
        sidebar,
        ".sf-chat-conversation-sidebar .sf-chat-history-sidebar-heading",
      ),
    ).toMatchObject({ "min-height": "46px" });
    expect(
      declarations(
        sidebar,
        ".sf-chat-conversation-sidebar .sf-chat-history-sidebar-brand",
      ),
    ).toMatchObject({ "font-size": "17px", "font-weight": "600" });
    expect(
      declarations(
        sidebar,
        ".sf-chat-conversation-sidebar .sf-chat-session-group-title",
      ),
    ).toMatchObject({ "font-size": "13px", "font-weight": "500" });
    expect(
      declarations(
        sidebar,
        ".sf-chat-conversation-sidebar .sf-chat-session-navigation li > button",
      ),
    ).toMatchObject({
      "min-height": "30px",
      "border-radius": "10px",
      "font-size": "13px",
    });
  });

  it("does not paint completed or nested tool labels with their activity's running state", () => {
    const { container } = render(
      <ChatPage appearance="agent">
        <ChatActivity label="Working" status="running">
          <ChatToolCall label="Complete" status="complete">
            <ChatToolCall label="Waiting" status="waiting">
              <p>Details</p>
            </ChatToolCall>
          </ChatToolCall>
        </ChatActivity>
      </ChatPage>,
    );
    const runningRule = rules(wideActivity).find(({ selector }) =>
      selector.includes('.sf-chat-activity[data-status="running"]'),
    )!;
    expect(runningRule.selector).toBe(
      '.sf-chat-activity[data-status="running"] > .sf-chat-disclosure',
    );
    expect(container.querySelectorAll(runningRule.selector)).toHaveLength(1);
    const statusRule = rules(wideActivity).find(({ selector }) =>
      selector.startsWith(".sf-chat-tool-title-narrow,"),
    )!;
    expect(container.querySelectorAll(statusRule.selector)).toHaveLength(1);
  });

  it("keeps desktop summaries content-sized, with adjacent timing and 4px grouped rows", () => {
    const summary = declarations(wideActivity, ".sf-chat-disclosure");
    expect(summary).toMatchObject({
      display: "inline-flex",
      gap: "4px",
      "min-height": "22px",
      "line-height": "1.5",
    });
    expect(summary.width).toBeUndefined();
    const timing = declarations(wideActivity, ".sf-chat-disclosure-meta");
    expect(timing["margin-inline-start"]).not.toBe("auto");
    expect(timing["font-size"]).toBe("12px");
    expect(
      declarations(
        wideActivity,
        ".sf-chat-activity > .sf-chat-disclosure-body > .sf-chat-disclosure-body-content",
      ).gap,
    ).toBe("4px");
  });

  it("animates tool and command disclosures without leaving closed content interactive", () => {
    const body = declarations(wideActivity, ".sf-chat-disclosure-body");
    expect(body).toMatchObject({
      display: "grid",
      "grid-template-rows": "0fr",
      opacity: "0",
      visibility: "hidden",
    });
    expect(body.transition).toContain(
      "grid-template-rows var(--motion-base) var(--ease-out)",
    );
    expect(
      declarations(wideActivity, '.sf-chat-disclosure-body[data-state="open"]'),
    ).toMatchObject({
      "grid-template-rows": "1fr",
      opacity: "1",
      visibility: "visible",
      "transition-delay": "0s",
    });
    expect(
      declarations(wideActivity, ".sf-chat-disclosure-body-content"),
    ).toMatchObject({
      "min-height": "0",
      overflow: "hidden",
      transform: "translateY(-2px)",
    });
    expect(
      declarations(
        wideActivity,
        '.sf-chat-disclosure-body[data-state="open"] > .sf-chat-disclosure-body-content',
      ).transform,
    ).toBe("none");
    const reducedMotion = rules(activity).find(
      ({ selector, declarations }) =>
        selector.includes(".sf-chat-disclosure-body") &&
        declarations.transition === "none",
    );
    expect(reducedMotion).toBeDefined();
  });
  it("matches the Codex Shell card radius and unruled title row", () => {
    expect(declarations(activity, ".sf-chat-command")).toMatchObject({
      "border-radius": "8px",
    });
    expect(
      declarations(activity, ".sf-chat-command-heading")["border-bottom"],
    ).toBe("0");
  });
  it("retains full-width touch rows and 11px timing in a narrow chat container", () => {
    expect(declarations(narrowActivity, ".sf-chat-disclosure")).toMatchObject({
      "min-height": "44px",
      "padding-block": "8px",
    });
    expect(
      declarations(narrowActivity, ".sf-chat-tool > .sf-chat-disclosure").width,
    ).toBe("100%");
    expect(
      declarations(narrowActivity, ".sf-chat-disclosure-meta")["font-size"],
    ).toBe("11px");
  });

  it("uses a block formatting context and source-matched heading/list-to-paragraph rhythm", () => {
    const root = '.sf-chat-page[data-appearance="agent"] .sf-chat-prose';
    expect(declarations(wideRhythm, root)).toMatchObject({
      display: "flow-root",
      "line-height": "1.625",
    });
    expect(declarations(wideRhythm, `${root} :is(h2, h3)`)["line-height"]).toBe(
      "calc(var(--sf-chat-prose-unit) * 7)",
    );
    expect(
      declarations(
        wideRhythm,
        `${root} > :where(p, .sf-chat-prose-text):where(:not(:first-child))`,
      )["margin-block-start"],
    ).toBe("calc(var(--sf-chat-prose-unit) * 2)");
    expect(
      declarations(
        wideRhythm,
        `${root} > :is(h1, h2, h3, h4) + :where(p, .sf-chat-prose-text)`,
      )["margin-block-start"],
    ).toBe("0");
    expect(declarations(narrowRhythm, root)).toMatchObject({
      "--sf-chat-prose-size": "15px",
      "line-height": "1.85",
    });
    expect(declarations(wideRhythm, `${root} h1`)).toMatchObject({
      "font-size": "1.5em",
      "line-height": "calc(var(--sf-chat-prose-unit) * 8)",
    });
    expect(declarations(wideRhythm, `${root} :not(pre) > code`)).toMatchObject({
      "font-size": "0.92em",
      padding: "1px 6px",
      "box-decoration-break": "clone",
    });
    expect(
      declarations(wideRhythm, `${root} :is(ul, ol) ul`)["list-style-type"],
    ).toBe("circle");
  });
  it("only fades streamed words when system and host motion are enabled", () => {
    const motion = chat.slice(
      chat.indexOf("@media (prefers-reduced-motion: no-preference)"),
    );
    expect(
      declarations(
        motion,
        ':root:not([data-motion="off"]) .sf-chat-prose .sf-chat-stream-word',
      ).animation,
    ).toContain("sf-chat-word-enter 700ms");
  });
});

it("uses transparent attachment click surfaces with a black remove control", () => {
  expect(declarations(attachments, ".sf-chat-attachment-open")).toMatchObject({
    background: "transparent",
  });
  expect(
    declarations(
      attachments,
      ".sf-chat-attachment-open:is(:hover, :focus-visible, :active)",
    ),
  ).toMatchObject({ background: "transparent" });
  const composerGhostHover = rules(composer).find(
    ({ selector }) =>
      selector.includes(
        ".sf-chat-composer[data-layout] .ui-button-ghost:is(",
      ) && selector.includes('[aria-pressed="true"]'),
  );
  expect(composerGhostHover?.selector.replace(/\s+/g, "")).toContain(
    ":not(.sf-chat-attachment-remove)",
  );
  expect(
    declarations(
      attachments,
      ".sf-chat-attachments .sf-chat-attachment-remove",
    ),
  ).toMatchObject({
    background: "transparent",
    "box-shadow": "none",
  });
  expect(
    declarations(
      attachments,
      ".sf-chat-attachments .sf-chat-attachment-remove:is(:hover:not(:disabled), :focus-visible)",
    ),
  ).toMatchObject({
    background: "transparent",
    "box-shadow": "none",
  });
  expect(
    declarations(
      attachments,
      ".sf-chat-attachments .sf-chat-attachment-remove > svg",
    ),
  ).toMatchObject({
    background: "#171717",
    color: "#fff",
    "border-radius": "50%",
  });
});
it("keeps Chat transcript and terminal scroll areas chainable at their edges", () => {
  expect(
    declarations(agent, ".sf-chat-transcript-scroll")["overscroll-behavior"],
  ).toBe("auto");
  expect(
    declarations(activity, ".sf-chat-command-scroll")["overscroll-behavior"],
  ).toBe("auto");
  expect(
    declarations(composer, ".sf-chat-composer-attachments")[
      "overscroll-behavior"
    ],
  ).toBe("auto");
  expect(
    declarations(attachments, ".sf-chat-attachments")[
      "overscroll-behavior-inline"
    ],
  ).toBe("auto");
});

it("keeps transient Chat surfaces and the find counter animated without width jumps", () => {
  expect(declarations(interaction, ".sf-chat-transcript-find")).toMatchObject({
    opacity: "0",
    visibility: "hidden",
    "pointer-events": "none",
  });
  expect(
    declarations(interaction, ".sf-chat-transcript-find[data-open]"),
  ).toMatchObject({
    opacity: "1",
    visibility: "visible",
    transform: "none",
  });
  const counter = declarations(interaction, ".sf-chat-transcript-find output");
  expect(counter).toMatchObject({
    width: "0",
    opacity: "0",
  });
  expect(counter.transition).toContain("width var(--motion-fast)");
  expect(
    declarations(interaction, ".sf-chat-transcript-find output[data-visible]"),
  ).toMatchObject({
    width: "4.5em",
    opacity: "1",
  });
  expect(
    declarations(interaction, ".sf-chat-suggestion-picker[data-open]")
      .animation,
  ).toContain("sf-chat-suggestion-picker-in");
  expect(declarations(interaction, ".sf-chat-suggestion-picker")).toMatchObject(
    {
      opacity: "0",
      visibility: "hidden",
    },
  );
  expect(
    declarations(agent, '.sf-chat-jump.ui-button[data-size="icon"]'),
  ).toMatchObject({
    width: "32px",
    "min-width": "32px",
    height: "32px",
    "min-height": "32px",
    padding: "0",
    "aspect-ratio": "1",
    "border-radius": "50%",
  });
  expect(declarations(agent, ".sf-chat-jump[data-visible]")).toMatchObject({
    opacity: "1",
    visibility: "visible",
  });
});

it("uses a compact review heading and one small tab/action bar without generic dialog spacing", () => {
  expect(declarations(parts, ".sf-chat-review-dialog .ui-dialog-heading")).toMatchObject({
    "min-height": "42px", padding: "8px 10px 8px 12px",
  });
  expect(declarations(parts, ".sf-chat-review-dialog .ui-dialog-heading h2")).toMatchObject({
    "font-size": "13px", "white-space": "nowrap", "text-overflow": "ellipsis",
  });
  expect(declarations(parts, ".sf-chat-review-tabs .ui-tabs-bar")).toMatchObject({
    "margin-bottom": "8px", border: "0",
  });
  expect(declarations(parts, ".sf-chat-review-tools .ui-copy-wrap .ui-copy-action")).toMatchObject({
    "min-width": "26px", padding: "0",
  });
  expect(declarations(parts, ".sf-chat-review-content :is(.sf-chat-diff-scroll, .sf-chat-review-source) > .ui-scroll-area-viewport")).toMatchObject({
    height: "auto", "max-height": "var(--sf-review-max)",
  });
});

it("keeps image placeholders in flow so lazy thumbnails can load and uses a small desktop find field", () => {
  const findStyles = interaction.slice(interaction.indexOf(".sf-chat-transcript-find {"));
  const [desktopFind, coarseFind] = findStyles.split("@media (pointer: coarse)");
  expect(activity).not.toContain('.sf-chat-image-activity-gallery > :not(:has(img');
  expect(declarations(activity, ".sf-chat-image-activity-placeholder")).toMatchObject({ width: "112px", height: "80px" });
  expect(declarations(interaction, '.sf-chat-transcript-find .ui-input[data-size="small"]')).toMatchObject({
    width: "148px", height: "26px", "min-height": "26px", "font-size": "12px",
  });
  expect(declarations(desktopFind, '.sf-chat-transcript-find .ui-button[data-size="icon"]')).toMatchObject({ padding: "0", "min-width": "24px" });
  expect(declarations(coarseFind, '.sf-chat-transcript-find .ui-button[data-size="icon"]')).toMatchObject({ "min-width": "32px" });
});
it("uses the shared top dialog and one common scroll viewport for chat search", () => {
  const dialog = ".ui-dialog.sf-chat-search-dialog";
  const dialogRule = declarations(sidebar, dialog);
  expect(dialogRule).not.toHaveProperty("top");
  expect(dialogRule).not.toHaveProperty("transform");
  expect(dialogRule).not.toHaveProperty("left");
  expect(
    declarations(
      sidebar,
      ".sf-chat-search-dialog .ui-dialog-body > .ui-scroll-area-viewport",
    )["overflow"],
  ).toBe("hidden");
  expect(declarations(sidebar, ".sf-chat-search-results")).not.toHaveProperty(
    "overflow-y",
  );
  expect(
    declarations(sidebar, ".sf-chat-search-results > .ui-scroll-area-viewport"),
  ).toMatchObject({
    display: "grid",
    "align-content": "start",
    "overscroll-behavior": "contain",
  });
});

it("reserves a real thumbnail footprint before and after SVG loading, without cyclic container sizing", () => {
  expect(declarations(activity, ".sf-chat-image-activity-item")).toMatchObject({
    width: "112px",
    "min-width": "112px",
    height: "80px",
  });
  expect(declarations(activity, ".sf-chat-image-activity-frame")).toMatchObject(
    { width: "112px", height: "80px" },
  );
  expect(
    declarations(activity, ".sf-chat-image-activity-frame > img"),
  ).toMatchObject({
    position: "absolute",
    width: "100%",
    height: "100%",
    "object-fit": "contain",
  });
  expect(
    declarations(activity, ".sf-chat-image-activity-gallery"),
  ).not.toHaveProperty("container-type");
  expect(activity).not.toContain("100cqi");
});

it("reveals Shell copy controls per region rather than on the entire card", () => {
  expect(activity).toContain("@media (hover: hover) and (pointer: fine)");
  expect(
    declarations(
      activity,
      ".sf-chat-command-line > .ui-copy-wrap > .ui-copy-action, .sf-chat-command-output-actions .ui-copy-action",
    ),
  ).toMatchObject({ opacity: "0", "pointer-events": "none" });
  expect(
    declarations(
      activity,
      ".sf-chat-command-line:hover > .ui-copy-wrap > .ui-copy-action, .sf-chat-command-output-wrap:hover .ui-copy-action, .sf-chat-command .ui-copy-action:focus-visible",
    ),
  ).toMatchObject({ opacity: "1", "pointer-events": "auto" });
  const desktop = activity.slice(
    0,
    activity.indexOf(
      compactQuery,
      activity.indexOf(".sf-chat-command-heading {"),
    ),
  );
  expect(
    declarations(
      desktop,
      '.sf-chat-command .ui-copy-wrap[data-display="action"] .ui-copy-action',
    ),
  ).toMatchObject({
    width: "24px",
    "min-width": "24px",
    height: "24px",
    "min-height": "24px",
  });
  expect(
    declarations(desktop, ".sf-chat-command-line > .ui-copy-wrap"),
  ).toMatchObject({ "inset-block-start": "6px", "inset-inline-end": "8px" });
  expect(
    declarations(desktop, ".sf-chat-command-output-actions"),
  ).toMatchObject({ "grid-area": "1 / 2", "margin-inline-end": "8px" });
  expect(activity).not.toContain(".sf-chat-command:not(:hover, :focus-within)");
});

it("animates the writing pen, not the sheet, and never replaces the terminal prompt with document lines", () => {
  const animated = rules(toolMotion).filter(
    (rule) => rule.declarations.animation,
  );
  const selectors = animated.map((rule) => rule.selector).join("\n");
  expect(selectors).toContain(".sf-chat-writing-pen");
  expect(selectors).toContain(".sf-chat-writing-lines");
  expect(selectors).toContain(".sf-chat-tool-icon-tool[data-active] > svg");
  expect(selectors).not.toContain(".sf-chat-writing-sheet");
  expect(selectors).not.toContain(".sf-chat-terminal-prompt-mark");
  expect(toolMotion).not.toContain("@keyframes sf-tool-prompt");
});
