import { useEffect, useState } from 'react'

// Re-renders the caller on a fixed tick so time-based values (heartbeat age,
// elapsed time) stay current even when no new data arrives.
export function useNow(intervalMs: number = 1000): Date {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), intervalMs)
    return () => clearInterval(id)
  }, [intervalMs])

  return now
}
