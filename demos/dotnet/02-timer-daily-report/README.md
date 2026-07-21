# Demo 02: Timer Daily Report

## Scenario

A timer-triggered function creates a small daily report artifact on a schedule.

## Why This Demo

- Shows CRON-based scheduling.
- Shows safe background workload pattern.
- Demonstrates writing output artifacts and logging useful schedule metadata.

## Trigger

- Timer trigger using `%DAILY_REPORT_SCHEDULE%`
- Default in sample settings: every 5 minutes

## Run

```bash
dotnet restore
dotnet build
func start
```

## Demo Notes

- Reports are written under `reports/` in the project folder while running locally.
- For workshop pace, keep schedule to every 5 minutes; for production, adjust to daily.

See `REQUIREMENTS.md` for installation and setup details.
