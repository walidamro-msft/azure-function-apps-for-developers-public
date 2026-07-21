# Requirements: Demo 04 Event Grid Blob Processor

## Install

- .NET SDK 10
- Azure Functions Core Tools v4

## Local Dependencies

- Azurite recommended for local storage setting parity.
- Azure subscription + Storage account + Event Grid subscription for full cloud demonstration.

## NuGet Packages (verified working versions)

- `Microsoft.Azure.Functions.Worker` 2.51.0
- `Microsoft.Azure.Functions.Worker.Sdk` 2.0.7
- `Microsoft.Azure.Functions.Worker.Extensions.EventGrid` 3.4.0
- `Azure.Messaging.EventGrid` 4.30.0

## Setup

1. Copy `local.settings.sample.json` to `local.settings.json`.
2. Run `dotnet restore`.
3. Run `func start`.
4. Send or receive Event Grid events.

## Build Notes

- Build output (`obj`/`bin`) is redirected to `%TEMP%\az-func-demos\<ProjectName>\` via the shared
  [`../Directory.Build.props`](../Directory.Build.props). This avoids a Windows `MAX_PATH`
  (260 char) failure caused by the Functions Worker SDK's nested `WorkerExtensions` sub-build
  path, which otherwise surfaces as a confusing `MSB3030: Could not copy the file ... because
  it was not found` error. No system/registry changes are required.
- Verified with `dotnet build` on .NET SDK 10.0.301: 0 warnings, 0 errors.

## Source Entry Points

- `Program.cs`
- `BlobCreatedEventFunction.cs`
