# OTLP Log Viewer

A small Next.js 16 + TypeScript app that consumes the
[Dash0 OTLP mock API](https://take-home-assignment-otlp-logs-api.vercel.app/api/logs)
and renders the records as a histogram, an expandable log list, and a
grouped-by-service view.

**Live (Vercel):** [https://dash0assignment.vercel.app/](https://dash0assignment.vercel.app/)

## Running locally

Copy [`.env.example`](./.env.example) to `.env.local` and set
`NEXT_PUBLIC_LOGS_API_URL` (not committed). For the public Dash0 mock, use
`https://take-home-assignment-otlp-logs-api.vercel.app/api/logs`. On
[Vercel](https://vercel.com), add the same variable under **Project →
Settings → Environment Variables** for Production (and Preview if you
like). `NEXT_PUBLIC_*` is inlined at build time; treat the value like
config, not a private server secret.

```bash
npm install
npm run dev          # http://localhost:3000
npm run build        # production build
npm test             # vitest run (one-shot)
npm run test:watch   # vitest watch
npm run lint         # ESLint
```

To point at a different endpoint for a single run:

```bash
NEXT_PUBLIC_LOGS_API_URL=http://localhost:3001/api/logs npm run dev
```

The variable is read in `src/config/env.ts`.

## Architecture (layered, dependencies point inward)

The codebase is split into four layers. **Dependencies only point inward**
(UI -> Application -> Data -> Domain). The OTLP wire format never leaks past
the data layer; everything above only sees `LogEntry[]`.

```
+--------------------------------------------------+
| Presentation: src/components/logs, src/app       |
|   Atomic: atoms/, molecules/, organisms/,         |
|   templates/logs-view.tsx                        |
|   Key pieces: severity-badge, time-cell (atoms);  |
|   log-row, log-details, states, histogram        |
|   tooltip/legend (molecules); logs-header,       |
|   logs-table, logs-grouped-view, logs-histogram  |
|   (organisms)                                    |
+--------------------------------------------------+
                       |
                       v
+--------------------------------------------------+
| Application: src/hooks                           |
|   use-logs-query, use-flat-logs,                 |
|   use-grouped-logs, use-histogram-buckets,       |
|   use-refresh-logs, toLogsErrorViewModel         |
|   (TanStack Query only referenced here)          |
+--------------------------------------------------+
                       |
                       v
+-------------------------+   +--------------------+
| Data: src/data/logs     |   | Domain:            |
|   attributes.ts         |-->| src/domain/logs    |
|   normalize.ts <-- ACL  |   |   types.ts         |
|   logs-repository.ts    |   |   severity.ts      |
|   http-logs-repository  |   |   group.ts         |
|   in-memory-...         |   |   histogram.ts     |
|   errors.ts             |   |                    |
+-------------------------+   +--------------------+
        |
        v
   (only place that imports @opentelemetry/* and
    speaks the OTLP wire format)
```

### Layering rules (currently enforced by review)

- `src/domain/` MUST NOT import from `react`, `next`, TanStack Query,
  OpenTelemetry packages, or `src/data/`.
- `src/data/` MUST NOT import from `react`, `next`, or TanStack Query.
- `@opentelemetry/otlp-transformer` (any subpath) is imported **only**
  inside `src/data/logs/` (concretely: `attributes.ts`, `normalize.ts`,
  `http-logs-repository.ts`).
- `src/components/` MUST NOT import from `src/data/`. Components consume
  data through hooks.
- `src/hooks/` is the only place TanStack Query is referenced.
- The concrete `LogsRepository` is constructed exactly once in
  [`src/providers/app-providers.tsx`](./src/providers/app-providers.tsx)
  (`createHttpLogsRepository(env.logsApiUrl)`) and injected via
  [`LogsRepositoryProvider`](./src/providers/logs-repository-provider.tsx).
  Swapping the implementation (e.g. for tests / Storybook / offline dev) is
  one line.

### UI structure (logs feature)

Under [`src/components/logs/`](./src/components/logs/), the feature follows
**atomic design**: **atoms** (single-purpose visuals), **molecules** (small
compositions), **organisms** (section-level UI), **templates** (page-level
orchestration — `logs-view.tsx`). Cross-cutting React providers live in
[`src/providers/`](./src/providers/) (not under `app/`).

## The normalization layer (anti-corruption boundary)

[`src/data/logs/normalize.ts`](./src/data/logs/normalize.ts) is the only
module that knows about OTLP shapes. It translates an
`IExportLogsServiceRequest` into a `readonly LogEntry[]` and absorbs every
quirk of the wire format at runtime:

- `timeUnixNano` is parsed as `BigInt` (any modern timestamp in nanoseconds
  exceeds `Number.MAX_SAFE_INTEGER`), then divided by `1_000_000n` to get
  milliseconds for `Date`.
- `severityNumber` is preserved as-is, so the details panel can show
  extension levels like `INFO2 = 10`.
- `severityText` is read straight from the wire (the mock always emits one
  of the seven OTLP buckets) and validated against the `Severity` union;
  unknown / missing values default to `UNSPECIFIED`.
- `service.name` falls back to `unknown_service` per OTel resource semantic
  conventions.
- Attributes are decoded recursively in [`attributes.ts`](./src/data/logs/attributes.ts)
  through every `IAnyValue` variant (`stringValue`, `boolValue`, `intValue`,
  `doubleValue`, `arrayValue`, `kvlistValue`, `bytesValue`).
- Output is `Object.freeze`d to prevent accidental downstream mutation.

### Why use the OTel package's types directly (no DTO aliases)

The wire types (`IExportLogsServiceRequest`, `IResourceLogs`, `ILogRecord`,
`IKeyValue`, `IAnyValue`) are imported from
`@opentelemetry/otlp-transformer/build/src/{logs,common}/internal-types`.
That subpath is the same one the brief's mock API server uses; the
package's public root in the version we use re-exports response types
and serializers but not the request-side interfaces.

Hand-written DTOs would be ~30 lines and would drift from the spec.
Re-aliasing the types (`export type LogsPayload = IExportLogsServiceRequest`)
adds an IDE hop without adding meaning. The anti-corruption boundary is
the **transform** in `normalize.ts`, not a renaming file. The layering
rule above is what confines `@opentelemetry/*` imports to one folder.

If a future minor version of the package moves the subpath, only three
files (`attributes.ts`, `normalize.ts`, `http-logs-repository.ts`) fail
to compile. Replacing them with hand-written interfaces is the documented
fallback.

## Testing strategy: targeted, not exhaustive

We test the modules where a silent bug would corrupt the user's mental
model of their logs, and stop there. UI is built last, after the data
it consumes is proven correct.

- `src/data/logs/__tests__/attributes.test.ts` — every `IAnyValue` variant
  including `kvlist`/`array` recursion and bytes.
- `src/data/logs/__tests__/normalize.test.ts` — id format, BigInt
  timestamp parsing, severity passthrough + unknown-defaults-to-UNSPECIFIED,
  attribute layering, ordering, freezing, empty input. **The most
  important file in the suite.**
- `src/domain/logs/__tests__/histogram.test.ts` — equal-width strategy,
  single-timestamp collapse, empty input, per-severity tallies,
  end-inclusive last bucket.
- `src/data/logs/__tests__/http-logs-repository.test.ts` — happy path,
  `HttpError` carrying status, `NetworkError` wrapping fetch failures,
  `AbortError` passthrough.

All four test files share one canonical fixture
([`fixtures/sample-payload.ts`](./src/data/logs/__tests__/fixtures/sample-payload.ts))
covering every severity bucket name, every `IAnyValue` variant, missing
optional fields, and far-future nanosecond timestamps.

Deliberately not in scope at this tier: hook integration tests, snapshot
tests, UI component tests, Recharts internals.

## Trade-offs and design notes

**Server Components vs Client Components.** `app/page.tsx` is a thin
RSC shell that mounts [`Providers`](./src/providers/app-providers.tsx)
(TanStack Query + repository context) + [`<LogsView />`](./src/components/logs/templates/logs-view.tsx), The mock regenerates random data
on every request, so neither SEO nor faster initial paint benefit from
a server fetch, and the Refresh interaction dominates the UX. An RSC
prefetch via `dehydrate` + `HydrationBoundary` is a possible upgrade
but not required.

**Repository pattern as a factory function.** `createHttpLogsRepository(endpoint)`
returns a `LogsRepository`. Same DI substitutability as a class, less
syntax, and tests can build minimal repository fakes inline
(`{ getLogs: async () => fixture }`) without `new`.

**Severity rendering** uses the wire `severityText` directly (the mock
always sends one of the seven bucket names). `severityNumber` is kept
visible in the details panel so extension levels like `INFO2 = 10` are
still legible. The palette uses both color and a one-letter prefix
(`F E W I D T ·`) so severity is decodable without color (CB-friendly);
see [`SEVERITY_TOKENS`](./src/domain/logs/severity.ts).

**Time formatting** is absolute UTC with milliseconds
(`yyyy-MM-dd HH:mm:ss.sss`) for unambiguous incident-triage display. The logs
header uses `useTick` so its live "updated … ago" label keeps updating without
storing derived time in state.

**Errors are typed** in the data layer and mapped for the UI in the
application layer. [`src/data/logs/errors.ts`](./src/data/logs/errors.ts)
exports `RepositoryError` → `NetworkError` / `HttpError(status, statusText)`.
[`toLogsErrorViewModel`](./src/hooks/use-logs-error.ts) turns those (and
generic `Error`) into `{ kind, title, message }` for
[`LogsErrorCard`](./src/components/logs/molecules/logs-error-card.tsx), so
presentation never imports `src/data/`. `AbortError` is still re-thrown from
the repository so unmount-during-fetch does not flash an error.

**Histogram.** Time range `[min, max]` from all entries split into 30
equal buckets (single-timestamp input collapses to one 1ms-wide
bucket; the last bucket is end-inclusive so `max` doesn't fall off).
Stacked Recharts `BarChart` keyed by severity, with a custom tooltip
showing the bucket window and per-severity counts. The chart dims
(`opacity-60`) during background refetches to avoid layout thrash.

## What I'd do with more time

- **zod runtime validation at the wire boundary** (highest priority).
  Add `data/logs/wire-schema.ts` with lazy `AnyValueSchema` /
  `LogsPayloadSchema`, have `createHttpLogsRepository` `safeParse` and
  throw a typed `ParseError` carrying `ZodIssue[]`. Surfaces API drift
  loudly. Drop-in: schema file + one new error class + one
  `safeParse` call; layers above are untouched.
- **Spec-compliant `severityFromNumber` fallback** for non-mock
  producers that emit `severityNumber` without `severityText`. ~7-line
  table-driven function pinned to the OTLP spec ranges
  (`0=UNSPECIFIED, 1-4=TRACE, 5-8=DEBUG, 9-12=INFO, 13-16=WARN,
17-20=ERROR, 21-24=FATAL`). Wired into the normalizer's `severityText`
  chain after the wire field. The mock always sends `severityText`, so
  this never fires here, but it's the spec-correct behavior for real
  producers — see the [OTLP Logs Data Model](https://github.com/open-telemetry/opentelemetry-specification/blob/main/specification/logs/data-model.md#field-severitynumber).
  (`@opentelemetry/api-logs` ships a runtime `SeverityNumber` enum but
  no built-in `severityNumber -> bucket name` function.)
- **Histogram brush selection cross-filtering the table.** Direct
  precursor to Part 2 ("filter logs"). Recharts `<Brush>` + a lifted
  `[start, end]` state in `LogsView`.
- **Histogram bar click highlights the logs in that bucket.** Recharts
  `onClick` on the stack (or per-series) to select a time window, then
  scroll to / visually emphasize matching rows in the table (natural
  pairing with brush range state above).
- **URL-as-state for `viewMode` and the future selected range.** Uses
  `useSearchParams` / `router.replace`; makes views shareable, which
  is exactly Part 2's "share findings" hint.
- **Auto-refresh interval toggle** (Off / 5s / 30s) via TanStack
  Query's `refetchInterval`.
- **eslint-plugin-boundaries** to lint-enforce the layering rules
  above instead of trusting reviewers.
- **Hook integration tests** with `renderHook` +
  `createInMemoryLogsRepository` injected through the
  `LogsRepositoryProvider`.
- **Virtualization** (TanStack Virtual / react-window) — irrelevant at
  the current ~100-record payload but the obvious upgrade path for
  larger volumes.
- **Storybook** for `SeverityBadge`, `LogDetails`, `LogsHistogram` —
  useful at team scale.

## Explicitly NOT in scope

- Filtering / search UI (the brief calls out Part 2 as discussion-only).
- A second backend / persistent store.
