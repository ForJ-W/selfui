import { access, mkdir, readFile, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(fileURLToPath(new URL("../", import.meta.url)));
const publicPreviewsDir = path.join(root, "apps/lab/public/native-previews");
const manifestPath = path.join(publicPreviewsDir, "manifest.json");
const checkOnly = process.argv.includes("--check");

const defaultPlatforms = [
  {
    platform: "windows",
    toolkit: "WinUI 3",
    download: {
      label: "SelfUI WinUI Showcase",
      format: "WinUI 3 (win-x64)",
      requirements: "Windows 10 1809+ (x64)",
      note: "本地运行 native/windows/preview 可交互全部 161 个 WinUI 3 原生场景",
    },
  },
  {
    platform: "android",
    toolkit: "Jetpack Compose",
    download: {
      label: "SelfUI Android Showcase",
      format: "Android APK",
      requirements: "Android 10+ (API 29+)",
      note: "本地编译 :preview:assembleDebug 安装即可体验全部 161 个 Jetpack Compose 原生场景",
    },
  },
  {
    platform: "macos",
    toolkit: "SwiftUI",
    download: {
      label: "SelfUI macOS Showcase",
      format: "macOS App",
      requirements: "macOS 13+ (Xcode 16+ 本地编译)",
      note: "包含全部 SwiftUI macOS 原生场景与深浅主题切换",
    },
  },
  {
    platform: "ios",
    toolkit: "SwiftUI",
    download: {
      label: "SelfUI iOS Showcase",
      format: "iOS Simulator / App",
      requirements: "iOS 16+ (Xcode 16+ 本地编译)",
      note: "包含全部 SwiftUI iOS 原生场景与深浅主题切换",
    },
  },
];

async function readJsonIfExists(filePath) {
  try {
    return JSON.parse(await readFile(filePath, "utf8"));
  } catch {
    return null;
  }
}

const rootPackage = JSON.parse(
  await readFile(path.join(root, "package.json"), "utf8"),
);
const existingManifest = await readJsonIfExists(manifestPath);

if (checkOnly) {
  if (!existingManifest || existingManifest.schema !== 1 || !existingManifest.platforms) {
    console.error("Missing or invalid apps/lab/public/native-previews/manifest.json");
    process.exit(1);
  }
  const errors = [];
  let imageCount = 0;
  for (const [platform, entry] of Object.entries(existingManifest.platforms)) {
    if (!entry || typeof entry !== "object") continue;
    for (const [fixture, variants] of Object.entries(entry.fixtures ?? {})) {
      if (!Array.isArray(variants)) continue;
      for (const variant of variants) {
        if (typeof variant?.src !== "string" || variant.src.includes("..") || variant.src.startsWith("/")) {
          errors.push(`${platform}/${fixture}: unsafe snapshot path ${String(variant?.src)}`);
          continue;
        }
        const filePath = path.join(publicPreviewsDir, variant.src);
        try {
          await access(filePath);
          const info = await stat(filePath);
          if (info.size < 100) {
            errors.push(`${platform}/${fixture}: snapshot file looks empty (${variant.src})`);
          }
          imageCount++;
        } catch {
          errors.push(`${platform}/${fixture}: missing snapshot file ${variant.src}`);
        }
      }
    }
  }
  if (errors.length > 0) {
    console.error(errors.join("\n"));
    process.exit(1);
  }
  console.log(`native snapshots verified: ${imageCount} files referenced in manifest.json`);
  process.exit(0);
}

const mergedPlatforms = {};
for (const entry of defaultPlatforms) {
  const fragmentPath = path.join(publicPreviewsDir, entry.platform, "manifest-fragment.json");
  const fragment = await readJsonIfExists(fragmentPath);
  const previous = existingManifest?.platforms?.[entry.platform];
  const fixtures = fragment?.fixtures ?? {};
  const hasSnapshots = Object.keys(fixtures).length > 0;
  mergedPlatforms[entry.platform] = {
    version: fragment?.version || rootPackage.version,
    toolkit: fragment?.toolkit || entry.toolkit,
    ...(fragment?.capturedAt ? { capturedAt: fragment.capturedAt } : {}),
    status: hasSnapshots ? "verified" : "pending-capture",
    download: {
      ...entry.download,
      ...(previous?.download ?? {}),
      ...(fragment?.download ?? {}),
    },
    fixtures,
  };
}

await mkdir(publicPreviewsDir, { recursive: true });
const nextManifest = {
  schema: 1,
  platforms: mergedPlatforms,
};
await writeFile(manifestPath, `${JSON.stringify(nextManifest, null, 2)}\n`, "utf8");
console.log(`Updated ${path.relative(root, manifestPath)} (version ${rootPackage.version})`);
