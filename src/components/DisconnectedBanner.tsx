import { LoaderCircle, WifiOff } from 'lucide-react'
import { STREAM_CLOSED_MESSAGE } from '../hooks/useEventStream'

interface DisconnectedBannerProps {
  isConnected: boolean
  connectionError: string | null
}

export function DisconnectedBanner({ isConnected, connectionError }: DisconnectedBannerProps) {
  // Waiting for the very first connection is not a "lost" connection, so the
  // banner appears only after the stream has reported an error.
  if (isConnected || connectionError === null) return null

  const willRetry = connectionError !== STREAM_CLOSED_MESSAGE

  return (
    <div
      role="status"
      aria-live="polite"
      className="sticky top-0 z-50 flex items-center justify-center gap-2 border-b border-amber-500/40 bg-amber-950/90 px-4 py-2 text-sm text-amber-200 backdrop-blur"
    >
      {willRetry ? (
        <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
      ) : (
        <WifiOff className="h-4 w-4" aria-hidden="true" />
      )}
      {connectionError}
    </div>
  )
}
