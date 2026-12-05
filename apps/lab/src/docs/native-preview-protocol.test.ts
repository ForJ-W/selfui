import { expect, it } from "vitest";
import {
  nativeFixtureFor,
  isNativePreviewFixture,
  nativePreviewAcceptsText,
  parseNativePreviewInput,
} from "./native-preview-protocol";

it("maps public and application routes to explicitly registered native scenes", () => {
  expect(nativeFixtureFor("component/button")).toBe("button");
  expect(nativeFixtureFor("application/authentication/sign-in")).toBe(
    "sign-in",
  );
  expect(nativeFixtureFor("component/select", "windows")).toBe("select");
  expect(nativeFixtureFor("component/select", "android")).toBe("select");
  expect(nativeFixtureFor("component/select", "macos")).toBe("select");
  expect(nativeFixtureFor("component/select", "ios")).toBe("select");
  expect(nativeFixtureFor("component/confirm-dialog", "macos")).toBe(
    "confirm-dialog",
  );
  expect(nativeFixtureFor("component/app-shell", "ios")).toBe("app-shell");
  expect(nativeFixtureFor("application/ai-agent/chat")).toBe("chat");
  expect(nativeFixtureFor("application/authentication/settings")).toBe(
    "auth-settings",
  );
  expect(nativeFixtureFor("application/account/settings")).toBe(
    "account-settings",
  );
  expect(nativeFixtureFor("component/use-field-id")).toBeUndefined();
  expect(isNativePreviewFixture("../button")).toBe(false);
});

it("forwards text only to fixtures with scoped editors", () => {
  expect(nativePreviewAcceptsText("chat-inline-message-edit")).toBe(true);
  expect(nativePreviewAcceptsText("chat-command-activity")).toBe(false);
  expect(nativePreviewAcceptsText("sandbox-preview")).toBe(false);
  expect(nativePreviewAcceptsText("code-block")).toBe(false);
});

it("allows only fixture-scoped normalized input and re-encodes messages", () => {
  expect(
    parseNativePreviewInput({
      type: "pointer",
      phase: "down",
      x: 0.1,
      y: 1,
      extra: "unused",
    }),
  ).toEqual({ type: "pointer", phase: "down", x: 0.1, y: 1 });
  expect(parseNativePreviewInput({ type: "key", key: "Backspace" })).toEqual({
    type: "key",
    key: "Backspace",
  });
  expect(parseNativePreviewInput({ type: "text", text: "演示" })).toEqual({
    type: "text",
    text: "演示",
  });
  for (const rejected of [
    { type: "pointer", phase: "down", x: -1, y: 0 },
    { type: "pointer", phase: "down", x: NaN, y: 0 },
    { type: "pointer", phase: "click", x: 1, y: 0 },
    { type: "key", key: "Home" },
    { type: "text", text: "hello\nworld" },
    { type: "text", text: "a".repeat(129) },
    { type: "command", args: ["something"] },
  ])
    expect(parseNativePreviewInput(rejected)).toBeUndefined();
});
