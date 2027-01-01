// @vitest-environment node
import { readFileSync, readdirSync } from "node:fs";
import { expect, it } from "vitest";
import { applications } from "../applications/registry";
import { componentDocs } from "./index";
import {
  nativeFixtureFor,
  nativePreviewTargets,
  nativePreviewTargetsFor,
  type NativePreviewTarget,
} from "./native-preview-protocol";
import type { NativePreviewPlatform } from "./preview-platforms";

const platforms = ["windows", "android", "macos", "ios"] as const;
const source = (path: string) =>
  readFileSync(new URL(`../../../../${path}`, import.meta.url), "utf8");
const applePreviewSources = "native/apple/preview/Sources";
const appleFixtureView = `${applePreviewSources}/FixtureView.swift`;
const appleCases = source(appleFixtureView)
  .split("enum PreviewTarget: String {")[1]
  .split("}")[0]
  .trim()
  .split(/\r?\n\s*/)
  .filter((line) => line.startsWith("case "))
  .flatMap((line) =>
    line.slice(5).split(",").map((item) => {
      const [name, id] = item.trim().split(/\s*=\s*/);
      return { name, id: id ? JSON.parse(id) as string : name };
    }),
  );

const webSurface = JSON.parse(source("native/contracts/web-surface.json")) as Record<
  string,
  { pending?: string[] }
>;
const pendingComponentIds = new Set(
  Object.values(webSurface)
    .flatMap((entry) => entry.pending ?? [])
    .map((name) => name.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase()),
);
const components = componentDocs
  .filter((doc) => doc.kind === "component" && !pendingComponentIds.has(doc.id))
  .map(({ id }): NativePreviewTarget => `component/${id}`);
const features = applications.flatMap(({ id, features }) =>
  features.map(
    ({ id: feature }): NativePreviewTarget => `application/${id}/${feature}`,
  ),
);

it("only exposes real catalog pages and covers each application entry", () => {
  expect(
    nativePreviewTargets.filter(
      (target) => ![...components, ...features].includes(target),
    ),
  ).toEqual([]);
  for (const platform of platforms)
    expect(
      features.filter((route) => !nativeFixtureFor(route, platform)),
    ).toEqual([]);
});

it.each(platforms)(
  "does not regress full public preview coverage on %s",
  (platform) => {
    expect(
      components.filter((route) => !nativeFixtureFor(route, platform)),
    ).toEqual([]);
  },
);

it("keeps the three native launcher allowlists in sync with website fixtures", () => {
  const fixtures = (platform: NativePreviewPlatform) =>
    [
      ...new Set(
        nativePreviewTargetsFor(platform).map((target) =>
          nativeFixtureFor(target, platform),
        ),
      ),
    ].sort();
  const windows = source("native/windows/preview/CatalogueFixtures.cs")
    .split("internal static bool Supports(string fixture) => fixture is")[1]
    .split(";")[0];
  const android = source(
    "native/android/preview/src/main/kotlin/dev/selfui/preview/PreviewFixtures.kt",
  )
    .split("internal enum class PreviewFixture(val id: String) {")[1]
    .split(";")[0];
  const apple = appleCases.map(({ id }) => id).sort();
  expect(
    [...windows.matchAll(/"([a-z-]+)"/g)].map((match) => match[1]).sort(),
  ).toEqual(fixtures("windows"));
  expect(
    [...android.matchAll(/\("([a-z-]+)"\)/g)].map((match) => match[1]).sort(),
  ).toEqual(fixtures("android"));
  expect(apple).toEqual(fixtures("macos"));
  expect(apple).toEqual(fixtures("ios"));
});

it("routes every SwiftUI fixture explicitly and includes shared sources in both Xcode targets", () => {
  const launcher = source(appleFixtureView);
  const dispatch = launcher.split("switch state.target {")[1].split(/\r?\n {12}}/)[0];
  const rendered = [...dispatch.matchAll(/^\s*case ([.\w,\s]+):/gm)].flatMap(
    ([, cases]) => cases.split(",").map((label) => label.trim().slice(1)),
  );
  expect(dispatch).not.toMatch(/\bdefault\s*:/);
  expect(rendered.sort()).toEqual(appleCases.map(({ name }) => name).sort());

  const project = source("native/apple/preview/SelfUIPreview.xcodeproj/project.pbxproj");
  const phases = [...project.matchAll(/isa = "PBXSourcesBuildPhase";\s*files = \(([^)]+)\);/g)];
  expect(phases).toHaveLength(2);
  const swiftSources = readdirSync(
    new URL(`../../../../${applePreviewSources}/`, import.meta.url),
    { withFileTypes: true },
  ).filter((entry) => entry.isFile() && entry.name.endsWith(".swift"));
  for (const { name: filename } of swiftSources) {
    const name = filename.slice(0, -".swift".length);
    const fileRef = project.match(new RegExp(`([0-9A-F]{24}) = \\{[^{}]+path = "${name}\\.swift";`))?.[1];
    expect(fileRef, name).toBeDefined();
    const buildRefs = [...project.matchAll(new RegExp(`([0-9A-F]{24}) = \\{[^{}]+fileRef = ${fileRef};`, "g"))];
    for (const [, files] of phases) {
      expect(buildRefs.filter(([, ref]) => files.includes(ref)), name).toHaveLength(1);
    }
  }
});

it("reports effective catalog coverage separately from native API parity", () => {
  if (!process.env.SELFUI_NATIVE_PREVIEW_COVERAGE) return;
  for (const platform of platforms) {
    const missing = components.filter(
      (route) => !nativeFixtureFor(route, platform),
    );
    console.log(
      `${platform}: ${components.length - missing.length}/${components.length} public component pages; ${features.length}/${features.length} application entries registered`,
    );
    if (missing.length)
      console.log(`${platform} missing: ${missing.join(", ")}`);
    if (process.env.SELFUI_NATIVE_PREVIEW_COVERAGE === "require-all")
      expect.soft(missing, platform).toEqual([]);
  }
});
