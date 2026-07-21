# Requirements: Demo 03 Durable Order Fulfillment

## Install

- .NET SDK 10
- Azure Functions Core Tools v4

## Local Dependencies

- Azurite or an Azure Storage account connection for `AzureWebJobsStorage`.
- Durable Functions requires storage backing for orchestration state.

## NuGet Packages (verified working versions)

- `Microsoft.Azure.Functions.Worker` 2.51.0
- `Microsoft.Azure.Functions.Worker.Sdk` 2.0.7
- `Microsoft.Azure.Functions.Worker.Extensions.Http` 3.2.0
- `Microsoft.Azure.Functions.Worker.Extensions.DurableTask` 1.4.0

> Note: version 1.3.1 of `Microsoft.Azure.Functions.Worker.Extensions.DurableTask` does not
> exist on NuGet; use 1.4.0 or newer. With 1.4.0, the orchestration context's current-time
> member is `TaskOrchestrationContext.CurrentUtcDateTime` (not `CurrentDateTimeUtc`), and
> `DurableTaskClient` requires `using Microsoft.DurableTask.Client;`.

## Setup

1. Copy `local.settings.sample.json` to `local.settings.json`.
2. Ensure `AzureWebJobsStorage` points to Azurite or Azure Storage.
3. Run `dotnet restore`.
4. Run `func start`.
5. Start orchestration via HTTP starter endpoint.

## Build Notes

- Build output (`obj`/`bin`) is redirected to `%TEMP%\az-func-demos\<ProjectName>\` via the shared
  [`../Directory.Build.props`](../Directory.Build.props). This avoids a Windows `MAX_PATH`
  (260 char) failure caused by the Functions Worker SDK's nested `WorkerExtensions` sub-build
  path, which otherwise surfaces as a confusing `MSB3030: Could not copy the file ... because
  it was not found` error. No system/registry changes are required.
- Verified with `dotnet build` on .NET SDK 10.0.301: 0 warnings, 0 errors.

## Source Entry Points

- `Program.cs`
- `OrderFulfillmentFunctions.cs`
