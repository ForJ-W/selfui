export const previewPlatforms = {
  web: { label: "Web", toolkit: "React DOM" },
  windows: { label: "Windows", toolkit: "WinUI 3" },
  android: { label: "Android", toolkit: "Jetpack Compose" },
  macos: { label: "macOS", toolkit: "SwiftUI" },
  ios: { label: "iOS", toolkit: "SwiftUI" },
} as const;

export type PreviewPlatform = keyof typeof previewPlatforms;
export type NativePreviewPlatform = Exclude<PreviewPlatform, "web">;

export function isPreviewPlatform(value: string): value is PreviewPlatform {
  return Object.hasOwn(previewPlatforms, value);
}
