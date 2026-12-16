import { expect, it } from "vitest";
import { applications } from "../applications/registry";
import { componentDocs } from "./index";
import { nativeCodeForDoc, nativeCodeForFeature } from "./native-code";
import { previewPlatforms, type PreviewPlatform } from "./preview-platforms";

const platforms = Object.keys(previewPlatforms) as PreviewPlatform[];

it("produces non-empty native code samples and imports for every public doc across all 5 platforms", () => {
  for (const doc of componentDocs) {
    for (const platform of platforms) {
      const sample = nativeCodeForDoc(doc, platform);
      expect(sample.badge.length).toBeGreaterThan(0);
      expect(sample.importStatement.length).toBeGreaterThan(0);
      expect(sample.usage.length).toBeGreaterThan(0);
      if (platform !== "web" && doc.kind === "component") {
        expect(sample.isNativeUi).toBe(true);
        expect(sample.usage).toContain(`SelfUI${doc.name}`);
      }
      if (platform !== "web" && doc.kind !== "component") {
        expect(sample.isNativeUi).toBe(false);
      }
    }
  }
});

it("produces platform-appropriate composition snippets for every application feature", () => {
  for (const app of applications) {
    for (const feature of app.features) {
      for (const platform of platforms) {
        const sample = nativeCodeForFeature(feature, platform);
        expect(sample.badge.length).toBeGreaterThan(0);
        expect(sample.note.length).toBeGreaterThan(0);
        expect(sample.usage.length).toBeGreaterThan(0);
      }
    }
  }
});
