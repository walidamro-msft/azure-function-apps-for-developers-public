using Azure.Messaging.EventGrid;
using Microsoft.Azure.Functions.Worker;
using Microsoft.Extensions.Logging;
using System.Text.Json;

namespace EventGridBlobDemo;

public class BlobCreatedEventFunction
{
    private readonly ILogger<BlobCreatedEventFunction> _logger;

    public BlobCreatedEventFunction(ILoggerFactory loggerFactory)
    {
        _logger = loggerFactory.CreateLogger<BlobCreatedEventFunction>();
    }

    [Function("ProcessBlobCreatedEvent")]
    public async Task Run([EventGridTrigger] EventGridEvent eventGridEvent)
    {
        _logger.LogInformation("Received Event Grid event. Id={Id}, Type={Type}", eventGridEvent.Id, eventGridEvent.EventType);

        if (!string.Equals(eventGridEvent.EventType, "Microsoft.Storage.BlobCreated", StringComparison.OrdinalIgnoreCase))
        {
            _logger.LogInformation("Ignoring non-blob-created event type: {Type}", eventGridEvent.EventType);
            return;
        }

        var outputDir = Path.Combine(Environment.CurrentDirectory, "processed-events");
        Directory.CreateDirectory(outputDir);

        var payload = new BlobCreatedAudit(
            eventGridEvent.Id,
            eventGridEvent.Topic,
            eventGridEvent.Subject,
            eventGridEvent.EventType,
            eventGridEvent.EventTime,
            DateTime.UtcNow,
            eventGridEvent.Data.ToString());

        string outputPath = Path.Combine(outputDir, $"event-{eventGridEvent.Id}.json");
        string json = JsonSerializer.Serialize(payload, new JsonSerializerOptions { WriteIndented = true });
        await File.WriteAllTextAsync(outputPath, json);

        _logger.LogInformation("Event written to {Path}", outputPath);
    }

    private sealed record BlobCreatedAudit(
        string EventId,
        string? Topic,
        string Subject,
        string EventType,
        DateTimeOffset EventTime,
        DateTime ProcessedAtUtc,
        string RawData);
}
