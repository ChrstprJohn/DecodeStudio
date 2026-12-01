using System.Text.Json;
using MyPortfolio.Models.ViewModels;

namespace MyPortfolio.Services;

public sealed class PublicPortfolioSnapshot(IConfiguration configuration, IWebHostEnvironment environment)
{
    private static readonly JsonSerializerOptions JsonOptions = new() { IncludeFields = true };
    private readonly SemaphoreSlim _refreshLock = new(1, 1);
    private readonly string? _path = configuration["PublicPortfolio:SnapshotPath"];
    private readonly string? _staticPath = configuration["PublicPortfolio:StaticPath"];

    public bool Enabled => !string.IsNullOrWhiteSpace(_staticPath) || CanRefresh;

    public bool CanRefresh => string.IsNullOrWhiteSpace(_staticPath) && !string.IsNullOrWhiteSpace(_path);

    public async Task<HomeViewModel?> ReadAsync()
    {
        if (!string.IsNullOrWhiteSpace(_staticPath))
        {
            await using var source = File.OpenRead(Path.Combine(environment.ContentRootPath, _staticPath));
            return await JsonSerializer.DeserializeAsync<HomeViewModel>(source, JsonOptions)
                ?? throw new InvalidDataException("The checked-in public portfolio is empty.");
        }

        if (!Enabled)
            return null;

        try
        {
            await using var file = File.Open(_path!, FileMode.Open, FileAccess.Read, FileShare.Read | FileShare.Delete);
            return await JsonSerializer.DeserializeAsync<HomeViewModel>(file, JsonOptions);
        }
        catch (FileNotFoundException)
        {
            return null;
        }
        catch (DirectoryNotFoundException)
        {
            return null;
        }
    }

    public async Task<HomeViewModel> GetAsync(HomeService source, bool refresh = false)
    {
        if (!Enabled)
            return await source.GetHomeAsync();

        if (refresh && !CanRefresh)
            throw new InvalidOperationException("Disable the checked-in public portfolio before refreshing from SQL.");

        if (!refresh && await ReadAsync() is { } saved)
            return saved;

        await _refreshLock.WaitAsync();
        try
        {
            if (!refresh && await ReadAsync() is { } existing)
                return existing;

            var model = await source.GetHomeAsync();
            Directory.CreateDirectory(Path.GetDirectoryName(Path.GetFullPath(_path!))!);
            var temporaryPath = _path + "." + Guid.NewGuid().ToString("N") + ".tmp";
            try
            {
                await using (var file = File.Create(temporaryPath))
                    await JsonSerializer.SerializeAsync(file, model, JsonOptions);

                File.Move(temporaryPath, _path!, overwrite: true);
            }
            finally
            {
                File.Delete(temporaryPath);
            }

            return model;
        }
        finally
        {
            _refreshLock.Release();
        }
    }
}
