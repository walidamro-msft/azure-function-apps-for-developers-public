# Demo 01: HTTP Product API

## Scenario

A simple HTTP-triggered function that returns product price data.

## Why This Demo

- Shows route parameters with isolated worker.
- Demonstrates JSON response and status codes.
- Useful baseline for API-style Functions apps.

## Endpoints

- `GET /api/products/{productId}`

Example:

```bash
curl --get "http://localhost:7071/api/products/1001"
```

## Run

```bash
dotnet restore
dotnet build
func start
```

## Files

- `Program.cs`
- `HttpProductLookupFunction.cs`
- `host.json`
- `local.settings.sample.json`

See `REQUIREMENTS.md` for installation and tooling details.
