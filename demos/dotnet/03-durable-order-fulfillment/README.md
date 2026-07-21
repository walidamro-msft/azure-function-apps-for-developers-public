# Demo 03: Durable Order Fulfillment

## Scenario

A durable orchestration models a simple order workflow:

1. Validate order
2. Reserve inventory (parallel)
3. Charge payment (parallel)
4. Create shipping label (parallel)
5. Return consolidated result

## Why This Demo

- Shows a practical orchestration with fan-out and fan-in.
- Uses the HTTP starter pattern that returns management endpoints.
- Gives a clear path to discuss reliability, retries, and long-running workflows.

## Start Orchestration

```bash
curl --request POST "http://localhost:7071/api/orders/start/ord-1001"
```

The response includes durable management URLs such as status, terminate, and purge-history.

## Run

```bash
dotnet restore
dotnet build
func start
```

## Files

- `Program.cs`
- `OrderFulfillmentFunctions.cs`
- `host.json`
- `local.settings.sample.json`

See `REQUIREMENTS.md` for installation and durable-specific setup notes.
