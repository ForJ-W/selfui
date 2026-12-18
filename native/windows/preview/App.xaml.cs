using System.Reflection;
using Microsoft.UI.Xaml;

namespace SelfUI.WinUI.Preview;

/// <summary>Standalone SelfUI WinUI 3 Showcase browser and offline snapshot exporter.</summary>
public partial class App : Application
{
    private ShowcaseWindow? showcase;

    public App() => InitializeComponent();

    protected override void OnLaunched(LaunchActivatedEventArgs args)
    {
        _ = RunAsync();
    }

    private async Task RunAsync()
    {
        try
        {
            var cli = Environment.GetCommandLineArgs();
            var exportDir = Option(cli, "--export-snapshots")
                ?? Environment.GetEnvironmentVariable("SELFUI_EXPORT_SNAPSHOTS_DIR");
            if (!string.IsNullOrWhiteSpace(exportDir))
            {
                var version = Option(cli, "--version")
                    ?? typeof(SelfUIButton).Assembly.GetCustomAttribute<AssemblyInformationalVersionAttribute>()?.InformationalVersion?.Split('+')[0]
                    ?? "1.1.44";
                var fixtures = Option(cli, "--fixtures")?.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);
                var themes = Option(cli, "--themes")?.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);
                await SnapshotExporter.RunAsync(exportDir, version, fixtures, themes);
                Exit();
                return;
            }

            var initial = Option(cli, "--fixture")
                ?? Environment.GetEnvironmentVariable("SELFUI_NATIVE_PREVIEW_FIXTURE")
                ?? "button";
            showcase = new ShowcaseWindow(initial);
            showcase.Window.Activate();
        }
        catch (Exception error)
        {
            Console.Error.WriteLine($"WinUI preview failed: {error.GetType().Name}: {error.Message}");
            Environment.ExitCode = 1;
            Exit();
        }
    }

    private static string? Option(string[] args, string flag)
    {
        for (var i = 0; i < args.Length; i++)
        {
            if (args[i] == flag && i + 1 < args.Length) return args[i + 1];
            if (args[i].StartsWith(flag + "=", StringComparison.Ordinal))
                return args[i][(flag.Length + 1)..];
        }
        return null;
    }
}
