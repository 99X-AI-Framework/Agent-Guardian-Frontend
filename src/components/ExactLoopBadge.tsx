import { AlertTriangle } from 'lucide-react'

// TODO(contract): confirm with Ayodhya that the detector always fires on the
// 3rd identical call, or expose the count on the event.
const EXACT_LOOP_REPETITIONS = 3

const HASH_PREFIX_LENGTH = 8

interface ExactLoopBadgeProps {
  toolName?: string | null
  argumentsHash?: string
}

export function ExactLoopBadge({ toolName, argumentsHash }: ExactLoopBadgeProps) {
  return (
    <div
      role="alert"
      className="flex flex-wrap items-center gap-x-4 gap-y-1 rounded-lg border border-amber-500/70 bg-gradient-to-r from-red-600/30 to-amber-500/20 px-3 py-2 text-amber-100 animate-alert-glow motion-reduce:animate-none"
    >
      <span className="flex items-center gap-2 text-sm font-bold tracking-wide">
        <AlertTriangle className="h-5 w-5 text-amber-300" aria-hidden="true" />
        EXACT LOOP DETECTED ({EXACT_LOOP_REPETITIONS}x Repetition)
      </span>
      <span className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-amber-200/90">
        <span>
          Tool: <span className="font-mono">{toolName ?? '—'}</span>
        </span>
        <span>
          Args hash:{' '}
          <span className="font-mono" title={argumentsHash}>
            {argumentsHash ? argumentsHash.slice(0, HASH_PREFIX_LENGTH) : '—'}
          </span>
        </span>
      </span>
    </div>
  )
}
