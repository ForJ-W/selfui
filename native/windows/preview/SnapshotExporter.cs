using System.Text.Json;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Controls;
using Microsoft.UI.Xaml.Media.Imaging;
using Windows.Graphics;
using Windows.Graphics.Imaging;
using Windows.Storage.Streams;

namespace SelfUI.WinUI.Preview;

internal static class SnapshotExporter
{
    private static readonly HashSet<string> FullHeightFixtures =
    [
        "sign-in",
        "auth-settings",
        "account-settings",
        "chat",
        "app-shell",
        "auth-layout",
    ];

    private static readonly HashSet<string> SpinnerWaitFixtures =
    [
        "spinner",
        "page-loading",
        "auth-loading-screen",
    ];

    internal static async Task RunAsync(
        string outputDir,
        string version,
        string[]? fixtureFilter = null,
        string[]? themes = null)
    {
        Directory.CreateDirectory(outputDir);
        var host = new Border { Width = PreviewScene.Width, Height = PreviewScene.Height };
        var window = new Window { Title = "SelfUI Snapshot Exporter", Content = host };
        window.AppWindow.ResizeClient(new SizeInt32(PreviewScene.Width, PreviewScene.Height));
        window.AppWindow.IsShownInSwitchers = false;
        window.AppWindow.Move(new PointInt32(-5000, -5000));

        var loaded = new TaskCompletionSource(TaskCreationOptions.RunContinuationsAsynchronously);
        host.Loaded += (_, _) => loaded.TrySetResult();
        window.AppWindow.Show(activateWindow: false);
        await loaded.Task;

        var selectedFixtures = fixtureFilter is { Length: > 0 }
            ? PreviewScene.AllFixtures.Where(f => fixtureFilter.Contains(f, StringComparer.Ordinal)).ToArray()
            : PreviewScene.AllFixtures;
        var selectedThemes = themes is { Length: > 0 }
            ? themes
            : ["light", "dark"];

        var frame = new RenderTargetBitmap();
        var overlay = new RenderTargetBitmap();
        var fragments = new Dictionary<string, List<object>>(StringComparer.Ordinal);
        var totalPngs = 0;

        foreach (var fixture in selectedFixtures)
        {
            var (baseWidth, baseHeight) = PreviewScene.SizeFor(fixture);
            var states = SnapshotStates.StatesFor(fixture);
            var multiState = states.Length > 1;
            var variants = new List<object>();
            foreach (var theme in selectedThemes)
            {
                var dark = theme == "dark";
                foreach (var state in states)
                {
                    var isModalOverlay = !FullHeightFixtures.Contains(fixture) && SnapshotStates.IsOverlayFullHeight(fixture, state.Id);
                    var sceneWidth = baseWidth;
                    var sceneHeight = FullHeightFixtures.Contains(fixture)
                        ? baseHeight
                        : fixture == "date-field" && state.Id == "open"
                            ? 660
                            : isModalOverlay
                                ? 580
                                : state.FullHeight
                                    ? 520
                                    : baseHeight;
                    if (host.Width != sceneWidth || host.Height != sceneHeight)
                    {
                        host.Width = sceneWidth;
                        host.Height = sceneHeight;
                        window.AppWindow.ResizeClient(new SizeInt32(sceneWidth, sceneHeight));
                    }
                    var scene = new PreviewScene(fixture, dark, state.Id, sceneWidth, sceneHeight);
                    host.RequestedTheme = dark ? ElementTheme.Dark : ElementTheme.Light;
                    host.Child = scene.Root;
                    host.UpdateLayout();
                    await Task.Delay(SpinnerWaitFixtures.Contains(fixture) ? 350 : 60);

                    await scene.PrepareSnapshotStateAsync();
                    host.UpdateLayout();
                    await Task.Delay(60);

                    var pixels = await scene.CaptureAsync(frame, overlay);
                    if (IsUniformFrame(pixels))
                    {
                        await Task.Delay(140);
                        host.UpdateLayout();
                        pixels = await scene.CaptureAsync(frame, overlay);
                    }

                    scene.CloseActiveOverlays();
                    host.UpdateLayout();
                    await Task.Delay(50);

                    var keepFullHeight = FullHeightFixtures.Contains(fixture) || isModalOverlay || state.FullHeight;
                    var cropHeight = keepFullHeight
                        ? sceneHeight
                        : MeasureContentHeight(pixels, sceneWidth, sceneHeight);
                    var cropped = cropHeight == sceneHeight
                        ? pixels
                        : pixels.AsSpan(0, sceneWidth * cropHeight * 4).ToArray();

                    var filename = state.Id == "default"
                        ? $"{fixture}-{theme}.png"
                        : $"{fixture}--{state.Id}-{theme}.png";
                    var destination = Path.Combine(outputDir, filename);
                    await SavePngAsync(destination, cropped, sceneWidth, cropHeight);
                    totalPngs++;

                    var variantId = state.Id == "default"
                        ? (dark ? "dark-default" : "default")
                        : (dark ? $"dark-{state.Id}" : state.Id);
                    var variantLabel = state.Id == "default"
                        ? (multiState ? "默认" : (dark ? "深色默认" : "浅色默认"))
                        : state.Label;
                    variants.Add(new
                    {
                        id = variantId,
                        label = variantLabel,
                        theme,
                        src = $"windows/{filename}",
                        width = sceneWidth,
                        height = cropHeight,
                    });
                }
            }
            fragments[fixture] = variants;
        }

        var manifest = new
        {
            platform = "windows",
            version,
            toolkit = "WinUI 3",
            capturedAt = DateTimeOffset.UtcNow.ToString("yyyy-MM-ddTHH:mm:ssZ"),
            status = "verified",
            download = new
            {
                label = "SelfUI WinUI Showcase",
                format = "WinUI 3 (win-x64)",
                requirements = "Windows 10 1809+ (x64)",
                note = $"包含全部 {PreviewScene.AllFixtures.Length} 个可交互 WinUI 3 原生场景与深浅主题切换",
            },
            fixtures = fragments,
        };
        var jsonPath = Path.Combine(outputDir, "manifest-fragment.json");
        await File.WriteAllTextAsync(
            jsonPath,
            JsonSerializer.Serialize(manifest, new JsonSerializerOptions { WriteIndented = true }) + "\n");

        Console.WriteLine($"Exported {totalPngs} WinUI 3 snapshots across {fragments.Count} fixtures to {outputDir}");
        window.Close();
    }

    private static bool IsUniformFrame(byte[] pixels)
    {
        if (pixels.Length < 4) return true;
        var b0 = pixels[0];
        var g0 = pixels[1];
        var r0 = pixels[2];
        for (var i = 4; i < pixels.Length; i += 16)
        {
            if (Math.Abs(pixels[i] - b0) > 2 ||
                Math.Abs(pixels[i + 1] - g0) > 2 ||
                Math.Abs(pixels[i + 2] - r0) > 2)
                return false;
        }
        return true;
    }

    private static int MeasureContentHeight(byte[] pixels, int sceneWidth, int sceneHeight)
    {
        var bgB = pixels[0];
        var bgG = pixels[1];
        var bgR = pixels[2];
        var stride = sceneWidth * 4;
        var lastContentRow = 120;
        for (var y = sceneHeight - 1; y >= 0; y--)
        {
            var rowOffset = y * stride;
            var hasInk = false;
            for (var x = 0; x < sceneWidth; x++)
            {
                var idx = rowOffset + x * 4;
                if (Math.Abs(pixels[idx] - bgB) > 4 ||
                    Math.Abs(pixels[idx + 1] - bgG) > 4 ||
                    Math.Abs(pixels[idx + 2] - bgR) > 4)
                {
                    hasInk = true;
                    break;
                }
            }
            if (hasInk)
            {
                lastContentRow = y;
                break;
            }
        }
        return Math.Clamp(lastContentRow + 28, 88, sceneHeight);
    }

    private static async Task SavePngAsync(string path, byte[] bgraPixels, int width, int height)
    {
        using var stream = new InMemoryRandomAccessStream();
        var encoder = await BitmapEncoder.CreateAsync(BitmapEncoder.PngEncoderId, stream);
        encoder.SetPixelData(
            BitmapPixelFormat.Bgra8,
            BitmapAlphaMode.Premultiplied,
            (uint)width,
            (uint)height,
            96,
            96,
            bgraPixels);
        await encoder.FlushAsync();

        using var file = File.Create(path);
        stream.Seek(0);
        using var input = stream.AsStreamForRead();
        await input.CopyToAsync(file);
    }
}
