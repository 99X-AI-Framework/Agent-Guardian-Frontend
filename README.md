# Agent Guardian – Operator Console

The browser dashboard for **Agent Guardian**. It shows live telemetry from a
supervised AI agent: LLM calls, tool executions, heartbeat health, dropped
telemetry, and the **Exact Loop** alert raised by the detection engine.

It is a read-only client of the Agent Guardian Backend API
(`http://127.0.0.1:8765`). It never talks to the agent directly.

## Tech stack

React 19, Vite, TypeScript, Tailwind CSS 3.4, Lucide React icons, the native
browser `EventSource` (SSE) and `fetch`. Tests use Vitest, Testing Library and
jsdom.

## Prerequisites

- **Node.js 22.12 or newer.** Vite needs 20.19+, but Vitest needs 22.12+, so
  Node 20 can run the app but not the tests.
- The Backend API running on `http://127.0.0.1:8765`, with CORS allowing the
  origin `http://localhost:3000`.

## Getting started

```powershell
npm install
npm run dev
```

Open <http://localhost:3000>. The dev server refuses to start on any other port
(`strictPort`), because the backend's CORS allow-list expects port 3000.

| Script | What it does |
| --- | --- |
| `npm run dev` | Start the dev server on port 3000 |
| `npm test` | Run all unit and component tests once |
| `npm run test:watch` | Re-run tests on every save |
| `npm run lint` | Lint with oxlint |
| `npm run build` | Type-check (app and tests) and build to `dist/` |
| `npm run preview` | Serve the production build locally |

## How it works

```text
useRunsList ──polls /api/runs every 2s──► RunSelector, LiveDashboard
     │ selectedRunId
     ▼
useEventStream ──SSE /api/stream?run_id=…&backfill=200──► ExecutionTimeline, LiveDashboard
     │ isConnected / connectionError
     ▼
Header (ONLINE/OFFLINE pill), DisconnectedBanner

useBackendHealth ──polls /api/health every 5s──► Header (DB indicator)
```

- **Run selection.** The console follows the active run until the operator picks
  one. "All Runs" streams every run. The stream opens only after the first
  `/api/runs` answer, so it starts on the right run instead of flashing
  "All Runs" first.
- **Health.** `computeHealth` reports a run as healthy while its
  `last_heartbeat_at` is at most 3 × 5 s = 15 s old. The dashboard re-checks it
  every second, so a stalled agent turns **UNHEALTHY** even when no new data
  arrives.
- **Heartbeats** never appear in the timeline.
- **Reconnects.** The browser resends `Last-Event-ID` when it reconnects, and
  rows already received are ignored, matched by `row_id`.
- **Exact Loop.** An event whose `detection_flags` contains `EXACT_LOOP` gets a
  pulsing **EXACT LOOP DETECTED (3x Repetition)** badge.

## Project structure

```text
src/
  App.tsx                 Layout and wiring of hooks to components
  types/types.ts          StoredEvent, RunRecord, HealthStatus (backend contract)
  types/health.ts         computeHealth and the heartbeat thresholds
  services/api.ts         fetchRuns, fetchHealth and the backend base URL
  hooks/useEventStream.ts SSE stream with row_id de-duplication
  hooks/useRunsList.ts    /api/runs polling and run selection
  hooks/useBackendHealth.ts /api/health polling
  hooks/useNow.ts         One-second clock for live durations
  components/             Header, RunSelector, LiveDashboard, ExecutionTimeline,
                          EventCard, ExactLoopBadge, DisconnectedBanner, RunStatusBadge
  utils/                  Formatting and event helpers
tests/
  fakes/FakeEventSource.ts  TEST-ONLY stand-in for the browser EventSource
  factories.ts              Test data builders (not real backend samples)
  *.test.ts(x)              Unit, component and App integration tests
```

## End-to-end verification (replay)

This needs the backend and Karunathilaka's fixtures (`fixtures/replay_to_sqlite.py`,
`fixtures/sample_events.jsonl`). Start them using the backend repository's own
instructions, then run `npm run dev` and work through this checklist:

- [ ] The header shows **ONLINE** and **DB OK**, and no banner is visible.
- [ ] The run dropdown lists the replay runs, including `loop-001` and `nohb-001`.
- [ ] Selecting `loop-001` shows LLM calls (purple) and tool executions (blue)
      in order, with no HEARTBEAT rows.
- [ ] Step 3 of `loop-001` shows the pulsing **EXACT LOOP DETECTED (3x Repetition)**
      badge with the tool name and an 8-character argument hash.
- [ ] `arguments_preview` shows redacted values (e.g. `[REDACTED]`) as plain text.
- [ ] Selecting `nohb-001` shows **HEALTHY**, then **UNHEALTHY – MISSED HEARTBEAT**
      about 15 s after its heartbeats stop.
- [ ] Ended runs show **Ended** and **ENDED**, and failed runs show **Failed**.
- [ ] Stopping the backend shows the amber "Backend connection lost" banner and
      **OFFLINE**. Restarting it hides the banner, and no timeline row is duplicated.
- [ ] "All Runs" shows events from every run, and the step count says "across all runs".

## Open contract questions

These assumptions come from the implementation plan and are not yet confirmed
by the backend. Each is marked `TODO(contract)` in the code.

**Karunathilaka (Backend API).** Please share `CONTRACT.md`, `contract.py`, the
`/api/stream` handler (or a raw `curl -N` capture), and sample `/api/runs` and
`/api/health` responses.

| Question | Where |
| --- | --- |
| Are SSE events sent without an `event:` name? Named events never reach `onmessage`. | `hooks/useEventStream.ts` |
| Does the SSE `id:` equal `row_id`? Is `Last-Event-ID` honoured on reconnect? | `hooks/useEventStream.ts` |
| What reconnect/backoff behaviour is expected after the browser gives up? | `hooks/useEventStream.ts` |
| Is 200 the intended backfill size? | `hooks/useEventStream.ts`, `components/LiveDashboard.tsx` |
| Do timestamps include a UTC offset (`Z` / `+00:00`)? | `types/types.ts` |
| Are the field names, optional fields and enum values exactly as in `types.ts`? | `types/types.ts` |
| Is `/api/runs` a bare array? In what order are runs returned? | `services/api.ts`, `hooks/useRunsList.ts` |
| What do `ok` and `db` mean in `/api/health`? | `components/Header.tsx` |
| Is CORS set to allow `http://localhost:3000`? | `services/api.ts` |

**Ayodhya (Normaliser / Detection).**

| Question | Where |
| --- | --- |
| Is the flag exactly `EXACT_LOOP`? What other flag values exist? | `utils/events.ts`, `types/types.ts` |
| Is it always the 3rd repetition? Is only that event flagged, or all three? | `components/ExactLoopBadge.tsx` |
| What does `is_transport_detail` mean, and should such events be hidden? | `components/EventCard.tsx` |

**Cooray (Worker & Hooks).**

| Question | Where |
| --- | --- |
| Is the heartbeat interval 5 s? | `types/health.ts` |
| Is `dropped_count` cumulative per run? Does it also appear on heartbeat events? | `components/LiveDashboard.tsx`, `hooks/useEventStream.ts` |

## Troubleshooting

| Symptom | Likely cause |
| --- | --- |
| `Port 3000 is in use` | Another dev server is running. Close it (`netstat -ano \| findstr :3000`) rather than changing the port. |
| OFFLINE, with a CORS error in DevTools | The backend does not allow `http://localhost:3000`. |
| ONLINE but the timeline stays empty | The backend probably sends named SSE events (see the first open question). |
| Every active run shows UNHEALTHY | The timestamps probably have no UTC offset and are being read as local time. |
| "Could not load runs: … expected an array" | `/api/runs` wraps the list in an object. Update `fetchRuns`. |
| Banner says the stream "will not retry automatically" | The backend returned an HTTP error for `/api/stream`. Fix it, then reload the page. |
