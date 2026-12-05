using System.Net;
using System.Net.Sockets;
using System.Text;
using System.Text.Json;
using Microsoft.UI.Dispatching;
using Microsoft.UI.Xaml.Media.Imaging;

namespace SelfUI.WinUI.Preview;

internal static class PreviewTransport
{
    internal static async Task RunAsync(PreviewScene scene, string portText, string? token)
    {
        if (!ushort.TryParse(portText, out var port) || port == 0 || token?.Length != 64 ||
            token.Any(c => !char.IsAsciiHexDigitLower(c))) throw new InvalidOperationException("Invalid preview bootstrap");
        using var cancellation = new CancellationTokenSource(TimeSpan.FromMinutes(6));
        var signal = cancellation.Token;
        using var host = new TcpClient(AddressFamily.InterNetwork) { NoDelay = true };
        await host.ConnectAsync(IPAddress.Loopback, port, signal);
        await using var stream = host.GetStream();
        await stream.WriteAsync(Encoding.ASCII.GetBytes(token + "\n"), signal);
        var input = ReadInputsAsync(stream, scene, scene.Root.DispatcherQueue, signal);
        _ = input.ContinueWith(_ => cancellation.Cancel(), TaskScheduler.Default);
        var frame = new RenderTargetBitmap();
        var overlay = new RenderTargetBitmap();
        var stopwatch = System.Diagnostics.Stopwatch.StartNew();
        try
        {
            while (!signal.IsCancellationRequested)
            {
                var started = stopwatch.Elapsed;
                var pixels = await scene.CaptureAsync(frame, overlay);
                await stream.WriteAsync(pixels, signal);
                var remaining = TimeSpan.FromMilliseconds(50) - (stopwatch.Elapsed - started);
                if (remaining > TimeSpan.Zero) await Task.Delay(remaining, signal);
            }
        }
        finally
        {
            await cancellation.CancelAsync();
            await input;
        }
    }

    private static async Task ReadInputsAsync(Stream stream, PreviewScene scene, DispatcherQueue dispatcher, CancellationToken signal)
    {
        using var reader = new StreamReader(stream, new UTF8Encoding(false, true), false, 1024, leaveOpen: true);
        while (await reader.ReadLineAsync(signal).ConfigureAwait(false) is { } line)
        {
            if (line.Length > 1024) return;
            var dispatched = new TaskCompletionSource(TaskCreationOptions.RunContinuationsAsynchronously);
            if (!dispatcher.TryEnqueue(() =>
            {
                try
                {
                    using var document = JsonDocument.Parse(line);
                    if (!signal.IsCancellationRequested) scene.Input(document.RootElement);
                }
                catch (JsonException) { }
                finally { dispatched.TrySetResult(); }
            })) return;
            await dispatched.Task.WaitAsync(signal).ConfigureAwait(false);
        }
    }
}
