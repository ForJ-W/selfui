import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ChatActivity, ChatPage, ChatToolCall } from "./index";

const activity = readFileSync(
  resolve("packages/application/src/chat-activity.css"),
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
const interaction = readFileSync(
  resolve("packages/application/src/chat-composer-interaction.css"),
  "utf8",
);
const compactQuery = "@container sf-chat (width < 600px)";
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
    expect(declarations(agent, `${page}[data-theme="dark"]`)["--sf-chat-composer-surface"]).toBe("#282828");
    expect(declarations(composer, `:where(${page}) .sf-chat-composer, .sf-chat-composer[data-layout]`)).toMatchObject({
      background: "var(--sf-chat-composer-surface, var(--surface))",
      "border-radius": "22px",
    });
    expect(declarations(composer, '.sf-chat-composer[data-layout="compact"]')["border-radius"]).toBe("999px");
    expect(declarations(composer, '.sf-chat-composer[data-layout="expanded"], .sf-chat-composer[data-layout="panel"]')["grid-template-areas"]).toBe(
      '"attachments attachments attachments" "prompt prompt prompt" "leading options trailing"',
    );
    expect(declarations(composer, '.sf-chat-composer[data-layout="panel"]')).toMatchObject({
      "border-radius": "24px",
      padding: "8px",
    });
    expect(declarations(composer, '.sf-chat-composer[data-layout="panel"] .sf-chat-prompt')["min-height"]).toBe("54px");
    expect(declarations(composer, ".sf-chat-composer[data-layout] .sf-chat-composer-options")["justify-self"]).toBe("end");
  });

  it("scopes the compact rail width and queue overlap to the composed chat variants", () => {
    expect(declarations(sidebar, ".sf-chat-page:has(> .sf-chat-page-sidebar > .sf-chat-conversation-sidebar)")).toMatchObject({
      "--sf-chat-sidebar-width": "300px",
    });
    const stack = '.sf-chat-compose-stack[data-composer-layout="panel"]';
    expect(declarations(agent, `.sf-chat-page[data-appearance="agent"] ${stack}`)).toMatchObject({
      "--sf-chat-composer-max-width": "46rem",
    });
    expect(declarations(interaction, `${stack} > .sf-chat-compose-queue:has(> .sf-chat-queue[data-layout="dock"])`)).toMatchObject({
      "--sf-chat-queue-underlap": "14px",
      "margin-inline": "14px",
      "margin-block-end": "calc(-1 * var(--sf-chat-queue-underlap))",
    });
    expect(declarations(interaction, '.sf-chat-queue[data-layout="dock"]')["padding-block-end"]).toBe("var(--sf-chat-queue-underlap, 0px)");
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
      "line-height": "1.625",
    });
    expect(summary.width).toBeUndefined();
    const timing = declarations(wideActivity, ".sf-chat-disclosure-meta");
    expect(timing["margin-inline-start"]).not.toBe("auto");
    expect(timing["font-size"]).toBe("12px");
    expect(
      declarations(wideActivity, ".sf-chat-activity > .sf-chat-disclosure-body")
        .gap,
    ).toBe("4px");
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
        `${root} > :is(p, .sf-chat-prose-text):not(:first-child)`,
      )["margin-block-start"],
    ).toBe("calc(var(--sf-chat-prose-unit) * 2)");
    expect(
      declarations(
        wideRhythm,
        `${root} > :is(h2, h3) + :is(p, .sf-chat-prose-text)`,
      )["margin-block-start"],
    ).toBe("0");
    expect(declarations(narrowRhythm, root)).toMatchObject({
      "--sf-chat-prose-size": "15px",
      "line-height": "1.85",
    });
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
