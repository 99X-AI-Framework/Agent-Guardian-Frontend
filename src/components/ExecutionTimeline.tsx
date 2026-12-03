import clsx from 'clsx'
import { ArrowDownToLine, CirclePlay, CircleStop, Radar } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { StoredEvent } from '../types/types'
import { formatTimestamp } from '../utils/format'
import { EventCard } from './EventCard'

interface ExecutionTimelineProps {
  events: StoredEvent[]
}

export function ExecutionTimeline({ events }: ExecutionTimelineProps) {
  const [autoScroll, setAutoScroll] = useState(true)
  const scrollRef = useRef<HTMLDivElement>(null)

  // useEventStream already drops heartbeats; filtering again keeps the
  // "heartbeats never reach the timeline" rule true for any caller.
  const timelineEvents = events.filter((e) => e.event_type !== 'HEARTBEAT')
  const lastRowId = timelineEvents.at(-1)?.row_id

  useEffect(() => {
    if (!autoScroll || lastRowId === undefined) return
    const el = scrollRef.current
    el?.scrollTo?.({ top: el.scrollHeight, behavior: 'smooth' })
  }, [autoScroll, lastRowId])

  return (
    <section
      aria-label="Execution timeline"
      className="flex min-h-0 flex-1 flex-col rounded-xl border border-slate-700 bg-slate-800/30"
    >
      <div className="flex items-center gap-3 border-b border-slate-700 px-4 py-2">
        <h2 className="text-xs font-medium uppercase tracking-wider text-slate-400">Execution Timeline</h2>
        <span className="text-xs tabular-nums text-slate-500">{timelineEvents.length} events</span>
        <button
          type="button"
          aria-pressed={autoScroll}
          onClick={() => setAutoScroll((on) => !on)}
          className={clsx(
            'ml-auto inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs ring-1 ring-inset transition-colors',
            autoScroll
              ? 'bg-indigo-500/20 text-indigo-200 ring-indigo-500/50'
              : 'text-slate-400 ring-slate-600 hover:text-slate-200',
          )}
        >
          <ArrowDownToLine className="h-3.5 w-3.5" aria-hidden="true" />
          Auto-scroll to latest
        </button>
      </div>

      <div ref={scrollRef} className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4">
        {timelineEvents.length === 0 ? (
          <EmptyState />
        ) : (
          timelineEvents.map((event) =>
            event.event_type === 'RUN_START' || event.event_type === 'RUN_END' ? (
              <LifecycleDivider key={event.row_id} event={event} />
            ) : (
              <EventCard key={event.row_id} event={event} />
            ),
          )
        )}
      </div>
    </section>
  )
}

function EmptyState() {
  return (
    <div className="flex h-full min-h-48 flex-col items-center justify-center gap-3 text-center text-slate-500">
      <Radar className="h-10 w-10 text-indigo-400/60" aria-hidden="true" />
      <p className="text-sm font-medium text-slate-400">Waiting for agent events…</p>
      <p className="max-w-sm text-xs">
        LLM calls and tool executions appear here as soon as the supervised agent runs.
      </p>
    </div>
  )
}

function LifecycleDivider({ event }: { event: StoredEvent }) {
  const isStart = event.event_type === 'RUN_START'
  const isError = event.status === 'ERROR'
  const Icon = isStart ? CirclePlay : CircleStop
  const label = isStart ? 'Run started' : isError ? 'Run ended with error' : 'Run ended'

  return (
    <div className="flex items-center gap-3 text-xs" role="separator" aria-label={label}>
      <span className="h-px flex-1 bg-slate-700" />
      <span className={clsx('flex items-center gap-1.5', isError ? 'text-red-300' : 'text-slate-400')}>
        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
        {label}
        <span className="font-mono text-slate-500">{event.run_id}</span>
        <span className="tabular-nums text-slate-500">{formatTimestamp(event.timestamp)}</span>
      </span>
      <span className="h-px flex-1 bg-slate-700" />
    </div>
  )
}
