# Requirements: Demo 02 Timer Daily Report

## Install

- .NET SDK 10
- Azure Functions Core Tools v4

## Local Dependencies

- Azurite recommended (because `AzureWebJobsStorage` is configured).

## NuGet Packages (verified working versions)

- `Microsoft.Azure.Functions.Worker` 2.51.0
- `Microsoft.Azure.Functions.Worker.Sdk` 2.0.7
- `Microsoft.Azure.Functions.Worker.Extensions.Timer` 4.3.1

## Setup

1. Copy `local.settings.sample.json` to `local.settings.json`.
2. Confirm or adjust `DAILY_REPORT_SCHEDULE`.
3. Run `dotnet restore`.
4. Run `func start`.

## Build Notes

- Build output (`obj`/`bin`) is redirected to `%TEMP%\az-func-demos\<ProjectName>\` via the shared
  [`../Directory.Build.props`](../Directory.Build.props). This avoids a Windows `MAX_PATH`
  (260 char) failure caused by the Functions Worker SDK's nested `WorkerExtensions` sub-build
  path, which otherwise surfaces as a confusing `MSB3030: Could not copy the file ... because
  it was not found` error. No system/registry changes are required.
- Verified with `dotnet build` on .NET SDK 10.0.301: 0 warnings, 0 errors.

## Source Entry Points

- `Program.cs`
- `TimerDailyReportFunction.cs`
