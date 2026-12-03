import clsx from 'clsx'
import type { EventType, StoredEvent } from '../types/types'
import { hasExactLoop } from '../utils/events'
import { formatTimestamp } from '../utils/format'
import { ExactLoopBadge } from './ExactLoopBadge'

const TYPE_BADGE_STYLES: Partial<Record<EventType, string>> = {
  LLM_CALL: 'bg-purple-500/15 text-purple-300 ring-purple-500/40',
  TOOL_EXECUTION: 'bg-blue-500/15 text-blue-300 ring-blue-500/40',
}

function eventTitle(event: StoredEvent): string {
  if (event.event_type === 'LLM_CALL') {
    return [event.provider, event.model].filter(Boolean).join(' · ') || 'LLM call'
  }
  return event.tool_name ?? 'Unknown tool'
}

interface EventCardProps {
  event: StoredEvent
}

export function EventCard({ event }: EventCardProps) {
  const isLoop = hasExactLoop(event)
  const isError = event.status === 'ERROR'

  return (
    <article
      className={clsx(
        'space-y-3 rounded-lg border bg-slate-800/60 p-3 transition-colors',
        isLoop ? 'border-amber-500' : isError ? 'border-red-500' : 'border-slate-700',
      )}
    >
      {isLoop && <ExactLoopBadge toolName={event.tool_name} argumentsHash={event.arguments_hash} />}

      <header className="flex flex-wrap items-center gap-2 text-sm">
        <span
          className={clsx(
            'rounded px-1.5 py-0.5 font-mono text-[11px] font-semibold ring-1 ring-inset',
            TYPE_BADGE_STYLES[event.event_type] ?? 'bg-slate-500/15 text-slate-300 ring-slate-500/40',
          )}
        >
          {event.event_type}
        </span>
        <span className="font-medium text-slate-100">{eventTitle(event)}</span>
        {event.step_id && <span className="font-mono text-xs text-slate-500">step {event.step_id}</span>}
        {/* TODO(contract): confirm what is_transport_detail means and how it should be shown. */}
        {event.is_transport_detail && (
          <span className="rounded bg-slate-700/60 px-1.5 py-0.5 text-[11px] text-slate-400">transport detail</span>
        )}
        <time dateTime={event.timestamp} className="ml-auto text-xs tabular-nums text-slate-400">
          {formatTimestamp(event.timestamp)}
        </time>
      </header>

      {/* Rendered as text, never HTML: previews come from agent tool arguments. */}
      {event.arguments_preview && (
        <pre className="overflow-x-auto whitespace-pre-wrap break-all rounded bg-slate-950 p-2 font-mono text-xs text-slate-300">
          {event.arguments_preview}
        </pre>
      )}

      <footer className="flex flex-wrap items-center gap-2 text-xs">
        {typeof event.duration_ms === 'number' && (
          <span className="rounded bg-slate-700/60 px-1.5 py-0.5 tabular-nums text-slate-300">
            {Math.round(event.duration_ms)}ms
          </span>
        )}
        <span
          className={clsx(
            'rounded px-1.5 py-0.5 font-semibold ring-1 ring-inset',
            isError
              ? 'bg-red-500/15 text-red-300 ring-red-500/40'
              : 'bg-emerald-500/15 text-emerald-300 ring-emerald-500/40',
          )}
        >
          {event.status}
        </span>
        <span className="ml-auto truncate font-mono text-slate-500" title={event.correlation_id}>
          {event.correlation_id}
        </span>
      </footer>
    </article>
  )
}
