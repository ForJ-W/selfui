import * as coreExports from "@selfui/core";
import * as applicationExports from "@selfui/application";
import * as authExports from "@selfui/auth";
import * as accountExports from "@selfui/account";
import * as utilityExports from "@selfui/utils";
import { categoryById } from "../docs";
import { expect, it } from "vitest";
import {
  applications,
  capabilitiesForFeature,
  validateApplications,
  featuresUsingCapability,
} from "./registry";
import {
  componentDocs,
  docById,
  docsForCollection,
  collectionForDoc,
} from "../docs";
import {
  categoryHref,
  docHref,
  featureHref,
  foundationsHref,
  routeFromHash,
} from "../navigation";

it("requires every application capability to exist independently in the public registry", () => {
  expect(validateApplications(applications)).toEqual([]);
  expect(applications.map((item) => item.id)).toEqual([
    "ai-agent",
    "authentication",
    "account",
  ]);
  expect(applications.flatMap((item) => item.features)).toHaveLength(4);
  for (const application of applications)
    for (const feature of application.features) {
      for (const kind of ["components", "tools"] as const)
        for (const doc of capabilitiesForFeature(feature, kind)) {
          expect(doc).toBe(docById.get(doc.id));
          expect(collectionForDoc(doc)).toBe(kind);
          expect(doc.usage).not.toBe("");
          expect(docHref(doc.id)).toBe(`#/public/${kind}/${doc.id}`);
        }
    }
});
it("rejects missing, duplicate and wrongly classified public references", () => {
  const application = applications[0],
    feature = application.features[0];
  const changed = (componentIds: string[], toolIds: string[] = []) => [
    { ...application, features: [{ ...feature, componentIds, toolIds }] },
  ];
  expect(validateApplications(changed(["not-registered"]))).toEqual([
    expect.stringContaining("Missing public capability"),
  ]);
  expect(validateApplications(changed(["button", "button"]))).toContainEqual(
    expect.stringContaining("Duplicate references"),
  );
  expect(
    validateApplications(changed(["format-bytes"], ["button"])),
  ).toHaveLength(2);
});
it("keeps all UI packages public and treats hooks and utilities as tools rather than applications", () => {
  expect(
    docsForCollection("components").length + docsForCollection("tools").length,
  ).toBe(componentDocs.length);
  expect(
    docsForCollection("tools").some((doc) => doc.id === "account-access-label"),
  ).toBe(true);
  for (const id of [
    "app-shell",
    "form-dialog",
    "load-state",
    "auth-layout",
    "account-settings",
    "chat-composer",
  ])
    expect(collectionForDoc(docById.get(id)!)).toBe("components");
  expect(applications.some((item) => item.name === "AppShell")).toBe(false);
  expect(
    featuresUsingCapability("chat-composer").map(
      ({ application, feature }) => `${application.id}/${feature.id}`,
    ),
  ).toEqual(["ai-agent/chat"]);
});
it("supports canonical public/application paths and retains legacy deep links", () => {
  expect(routeFromHash(docHref("chat-composer"))).toEqual({
    kind: "doc",
    id: "chat-composer",
  });
  expect(routeFromHash(docHref("format-bytes"))).toEqual({
    kind: "doc",
    id: "format-bytes",
  });
  expect(routeFromHash(featureHref("ai-agent", "chat"))).toEqual({
    kind: "feature",
    applicationId: "ai-agent",
    featureId: "chat",
  });
  expect(routeFromHash("#/chat")).toEqual(
    routeFromHash(featureHref("ai-agent", "chat")),
  );
  expect(routeFromHash("#/auth")).toEqual({
    kind: "feature",
    applicationId: "authentication",
    featureId: "sign-in",
  });
  expect(routeFromHash("#/docs/button")).toEqual({ kind: "doc", id: "button" });
  expect(routeFromHash(categoryHref("core", "tools"))).toEqual({
    kind: "page",
    page: "tools",
    category: "core",
  });
  expect(routeFromHash(categoryHref("core", "components"))).toEqual({
    kind: "page",
    page: "components",
    category: "core",
  });
  expect(routeFromHash(foundationsHref())).toEqual({
    kind: "page",
    page: "foundations",
  });
  expect(routeFromHash(foundationsHref("tokens"))).toEqual({
    kind: "page",
    page: "foundations",
    foundationSection: "tokens",
  });
  expect(routeFromHash("#/public/foundations/platforms")).toEqual({
    kind: "page",
    page: "foundations",
    foundationSection: "platforms",
  });
  expect(routeFromHash("#/foundations/principles")).toEqual({
    kind: "page",
    page: "foundations",
    foundationSection: "principles",
  });
  expect(routeFromHash("#/foundations")).toEqual({
    kind: "page",
    page: "foundations",
  });
  expect(routeFromHash("#/public/category/core")).toEqual({
    kind: "page",
    page: "public",
    category: "core",
  });
  expect(routeFromHash("#/application/application")).toEqual({
    kind: "page",
    page: "public",
    category: "application",
  });
  expect(routeFromHash("#/application/ai-agent/chat/preview")).toEqual(
    routeFromHash(featureHref("ai-agent", "chat")),
  );
  expect(routeFromHash("#/application/unknown")).toEqual({
    kind: "page",
    page: "application",
  });
});

it("requires application references to resolve to actual exported implementations, not just catalog labels", () => {
  const packages: Record<string, Record<string, unknown>> = {
    "@selfui/core": coreExports,
    "@selfui/application": applicationExports,
    "@selfui/auth": authExports,
    "@selfui/account": accountExports,
    "@selfui/utils": utilityExports,
  };
  for (const application of applications)
    for (const feature of application.features) {
      for (const id of [...feature.componentIds, ...feature.toolIds]) {
        const doc = docById.get(id)!;
        const packageName = categoryById(doc.category).packageName;
        const names = /^import\s+\{([^}]+)\}\s+from\s+["']([^"']+)["']/.exec(
          doc.importStatement,
        );
        expect(names?.[2], doc.importStatement).toBe(packageName);
        for (const name of names![1]
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean)) {
          expect(
            ["function", "object"],
            `${application.id}/${feature.id} → ${packageName}.${name}`,
          ).toContain(typeof packages[packageName][name]);
        }
      }
    }
});
