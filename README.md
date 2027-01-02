# repo-health

**Code-structure health signals for TypeScript repos — a library, a verbspec CLI, and a CI gate.** Fills the bounded-systems gap: [`drift-gate`](https://github.com/bounded-systems/drift-gate) gates a package's *public surface*; `repo-health` gates its *internal structure* — the signals that otherwise only come from external tools (skott, dependency-cruiser).

Built on the TypeScript compiler via `ts-morph`, so findings are **real import/export edges, not text matches** — a `@example import …` in a JSDoc comment is not an edge and cannot produce a phantom cycle (the failure mode that fools grep- and some scanner-based tools).

## Verbs

```
repo-health cycles    --root . --include src            # import cycles
repo-health god-files --root . --include src            # files over a LOC/export budget
repo-health hubs      --root . --include src --top 15    # import fan-in — what ripples widest
repo-health stale-prs --stale-days 14                    # open PRs older than 14d (orphaned/forgotten)
```

Each verb is a [verbspec](https://github.com/bounded-systems/verbspec) `VerbSpec`, so the same definitions project to **CLI (proactive)**, **exit code (CI gate)**, and **MCP** for free.

`stale-prs` is the one signal that isn't in the source tree, so it reaches the **GitHub API** — resolving the repo from `--repo owner/name`, `GITHUB_REPOSITORY` (CI), or the git remote, and reading `GITHUB_TOKEN`/`GH_TOKEN` when present. It flags open PRs past `--stale-days`, the health signal for release/version PRs that were superseded but never closed. Its pure scorer is unit-tested; only the fetch touches the network.

## Proactive vs CI

- **Proactive** — run a verb, read the JSON/rendered report on demand.
- **CI gate** — add `--gate`: findings become **exit 1**, so it drops straight into a workflow. A scan that matches no file is an error (**exit 2**), with or without `--gate`.

```yaml
- run: deno run -A jsr:@bounded-systems/repo-health/cli cycles --include src --gate
- run: deno run -A jsr:@bounded-systems/repo-health/cli god-files --include src --maxLoc 400 --gate
```

Gate on **regressions**, not absolutes: pin the current findings as a committed baseline and fail only on new cycles / newly-oversized files, ratcheting the budget down over time — the same golden pattern drift-gate uses for surface.
## Status

`cycles`, `god-files`, `hubs`, `stale-prs` working. Known limits, honestly:
- Cycles are elementary directed paths, with rotations counted once. The scan
  fails before writing a partial baseline above 1,000 cycles, 100,000 output
  vertices or 1,000,000 search edge visits within strongly connected components.
  Narrow the scan on overflow. Cycle golden keys now encode ordered chains as
  JSON. Review existing findings and generate a fresh baseline at a new path,
  since old sorted keys lost direction.
- `dead`-code (unused files/exports) and `verbs` (verbspec registry health) verbs are planned; today knip covers the former externally.

## License

[MIT](LICENSE) — permissive, so it can gate any repo (including commercial pipelines), unlike the noncommercial bounded-systems products.
