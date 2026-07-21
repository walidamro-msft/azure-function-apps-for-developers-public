# Demo 04: Event Grid Blob Processor

## Scenario

An Event Grid-triggered function handles blob created events and writes a local audit file.

## Why This Demo

- Demonstrates event-driven Azure Functions integration.
- Shows filtering and branching by event type.
- Creates a visible artifact for workshop walkthroughs.

## Trigger

- Event Grid trigger
- Expected primary event type: `Microsoft.Storage.BlobCreated`

## Run

```bash
dotnet restore
dotnet build
func start
```

## Demo Notes

- For local learning, you can post sample Event Grid payloads.
- For end-to-end Azure demo, connect a Storage account Event Grid subscription to this function endpoint.
- Processed audit files are written to `processed-events/`.

See `REQUIREMENTS.md` for setup and dependency details.
