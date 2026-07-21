# .NET 10 Azure Functions Demos

This set contains four focused Azure Functions demos using C# isolated worker on .NET 10.

## Prerequisites

- .NET SDK 10
- Azure Functions Core Tools v4
- Azurite (recommended for local storage emulation)
- Azure subscription (for Event Grid end-to-end demo)

## Demos

1. [01-http-product-api](./01-http-product-api/README.md)
   - HTTP trigger demo for basic API patterns.
2. [02-timer-daily-report](./02-timer-daily-report/README.md)
   - Timer trigger demo for scheduled workloads.
3. [03-durable-order-fulfillment](./03-durable-order-fulfillment/README.md)
   - Durable Functions orchestration demo with parallel activities.
4. [04-eventgrid-blob-processor](./04-eventgrid-blob-processor/README.md)
   - Event Grid trigger demo for storage events.

## Suggested Demo Order

1. HTTP
2. Timer
3. Event Grid
4. Durable Functions

## Install Quick Check

```bash
func --version
dotnet --version
```

## Open All Demos At Once

- `AzureFunctionsDemos.sln`
- `AzureFunctionsDemos.slnx`

Both solution files include all four demo projects.

## Build Output Location

This folder includes a shared `Directory.Build.props` that redirects each project's `obj`/`bin`
output to `%TEMP%\az-func-demos\<ProjectName>\`. This avoids a Windows `MAX_PATH` (260 char)
failure caused by the Functions Worker SDK's nested `WorkerExtensions` sub-build path, which can
otherwise surface as a confusing `MSB3030: Could not copy the file ... because it was not found`
error when building deep repo paths. No system/registry changes are required; this is purely a
project-level build setting.

All four demos are verified to build with `dotnet build` (0 warnings, 0 errors) on .NET SDK 10.0.301.

## Common Run Pattern

From any demo folder:

```bash
dotnet restore
dotnet build
func start
```

Each demo includes a `REQUIREMENTS.md` file with package and setup details.
