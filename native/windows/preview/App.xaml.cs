using Microsoft.UI.Xaml;
using Windows.Graphics;

namespace SelfUI.WinUI.Preview;

/// <summary>A per-session WinUI demo process; no desktop capture or global input.</summary>
public partial class App : Application
{
    private Window? window;

    public App() => InitializeComponent();

    protected override void OnLaunched(LaunchActivatedEventArgs args)
    {
        try { Launch(); }
        catch (Exception error)
        {
            Console.Error.WriteLine($"WinUI preview failed: {error.GetType().Name} ({error.HResult:X8})");
            Environment.ExitCode = 1;
            Exit();
        }
    }

    private void Launch()
    {
        var fixture = Environment.GetEnvironmentVariable("SELFUI_NATIVE_PREVIEW_FIXTURE") ?? "button";
        if (!PreviewScene.Supports(fixture)) { Exit(); return; }
        var scene = new PreviewScene(fixture);
        window = new Window { Title = "SelfUI · WinUI Preview", Content = scene.Root };
        window.AppWindow.ResizeClient(new SizeInt32(PreviewScene.Width, PreviewScene.Height));
        var port = Environment.GetEnvironmentVariable("SELFUI_NATIVE_PREVIEW_PORT");
        if (port is not null)
        {
            window.AppWindow.IsShownInSwitchers = false;
            window.AppWindow.Move(new PointInt32(-5000, -5000));
            scene.Root.Loaded += Connect;
        }
        if (port is null) window.Activate();
        else window.AppWindow.Show(activateWindow: false);

        async void Connect(object sender, RoutedEventArgs args)
        {
            scene.Root.Loaded -= Connect;
            try
            {
                var token = Environment.GetEnvironmentVariable("SELFUI_NATIVE_PREVIEW_TOKEN");
                await PreviewTransport.RunAsync(scene, port!, token);
            }
            catch (Exception error) when (error is IOException or OperationCanceledException or System.Net.Sockets.SocketException)
            {
                // An ended lease is normal. No input, token or frame is persisted.
            }
            catch (Exception error)
            {
                Console.Error.WriteLine($"WinUI preview failed: {error.GetType().Name} ({error.HResult:X8})");
                Environment.ExitCode = 1;
            }
            finally { Exit(); }
        }
    }
}
