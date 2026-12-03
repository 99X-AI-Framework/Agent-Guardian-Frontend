import clsx from 'clsx'
import type { RunStatus } from '../types/types'
import { RUN_STATUS_LABELS } from '../utils/format'

const STATUS_STYLES: Record<RunStatus, string> = {
  active: 'bg-emerald-500/15 text-emerald-300 ring-emerald-500/40',
  ended: 'bg-slate-500/15 text-slate-300 ring-slate-500/40',
  failed: 'bg-red-500/15 text-red-300 ring-red-500/40',
}

const DOT_STYLES: Record<RunStatus, string> = {
  active: 'bg-emerald-400',
  ended: 'bg-slate-400',
  failed: 'bg-red-400',
}

interface RunStatusBadgeProps {
  status: RunStatus
}

export function RunStatusBadge({ status }: RunStatusBadgeProps) {
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset',
        STATUS_STYLES[status],
      )}
    >
      <span className={clsx('h-1.5 w-1.5 rounded-full', DOT_STYLES[status])} aria-hidden="true" />
      {RUN_STATUS_LABELS[status]}
    </span>
  )
}
