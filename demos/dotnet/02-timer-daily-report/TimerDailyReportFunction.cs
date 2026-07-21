using Microsoft.Azure.Functions.Worker;
using Microsoft.Extensions.Logging;
using System.Text.Json;

namespace TimerReportDemo;

public class TimerDailyReportFunction
{
    private readonly ILogger<TimerDailyReportFunction> _logger;

    public TimerDailyReportFunction(ILoggerFactory loggerFactory)
    {
        _logger = loggerFactory.CreateLogger<TimerDailyReportFunction>();
    }

    [Function("GenerateDailyReport")]
    public async Task Run([TimerTrigger("%DAILY_REPORT_SCHEDULE%", RunOnStartup = false)] TimerInfo timerInfo)
    {
        var report = new DailyReport(
            DateOnly.FromDateTime(DateTime.UtcNow),
            OrdersProcessed: Random.Shared.Next(120, 220),
            GrossSales: Math.Round((decimal)(Random.Shared.NextDouble() * 5000 + 10000), 2),
            Currency: "USD",
            GeneratedAtUtc: DateTime.UtcNow);

        string json = JsonSerializer.Serialize(report, new JsonSerializerOptions { WriteIndented = true });
        string outputDir = Path.Combine(Environment.CurrentDirectory, "reports");
        Directory.CreateDirectory(outputDir);

        string outputFile = Path.Combine(outputDir, $"daily-report-{DateTime.UtcNow:yyyyMMdd-HHmmss}.json");
        await File.WriteAllTextAsync(outputFile, json);

        _logger.LogInformation("Timer fired at {Time}. Report written to {Path}", DateTime.UtcNow, outputFile);
        _logger.LogInformation("Timer is past due: {IsPastDue}", timerInfo.IsPastDue);
        _logger.LogInformation("Previous scheduled run: {Last}", timerInfo.ScheduleStatus?.Last);
        _logger.LogInformation("Schedule status last updated: {LastUpdated}", timerInfo.ScheduleStatus?.LastUpdated);

        string consoleLine =
            $"[TimerDailyReport] pastDue={timerInfo.IsPastDue}; last={timerInfo.ScheduleStatus?.Last}; lastUpdated={timerInfo.ScheduleStatus?.LastUpdated}; reportPath={outputFile}";

        Console.WriteLine(consoleLine);
        Console.Error.WriteLine(consoleLine);
        _logger.LogWarning("CONSOLE {ConsoleLine}", consoleLine);
    }

    private sealed record DailyReport(
        DateOnly Date,
        int OrdersProcessed,
        decimal GrossSales,
        string Currency,
        DateTime GeneratedAtUtc);
}
