# Azure Functions Demo Projects

This folder contains demo projects used in the Azure Functions workshop.

## Goals

- Provide practical, runnable demos for common Azure Functions patterns.
- Keep each demo focused on one concept.
- Make it easy to add demos for more languages over time.

## Folder Structure

- `dotnet/` - .NET 10 demos (available now)
- `javascript/` - planned
- `typescript/` - planned
- `python/` - planned
- `java/` - planned
- `go/` - planned
- `powershell/` - planned

## Start Here (.NET)

See [./dotnet/README.md](./dotnet/README.md).

## Planned Language Expansion

To add another language in the future:

1. Create a language folder under `demos/`.
2. Add a language-level `README.md` with prerequisites and demo links.
3. Keep the same demo numbering where possible:
   - `01-http-...`
   - `02-timer-...`
   - `03-durable-...`
   - `04-eventgrid-...`
4. Add per-demo:
   - `README.md`
   - `REQUIREMENTS.md`
   - source files

## Notes

- All demos are workshop-oriented and intentionally small.
- Production hardening (networking, RBAC detail, CI/CD policies) should be added separately.
