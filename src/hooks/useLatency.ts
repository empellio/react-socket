import { useEffect, useRef, useState } from 'react'
import { useSocket } from './useSocket'

export function useLatency(intervalMs: number = 5000) {
  const { socket } = useSocket()
  const [latencyMs, setLatencyMs] = useState<number | null>(null)
  const timerRef = useRef<number | null>(null)

  useEffect(() => {
    if (!socket) return
    let cancelled = false
    function ping() {
      const t0 = performance.now()
      socket.timeout(intervalMs).emit('presence:ping' as any, { at: Date.now() }, () => {
        const t1 = performance.now()
        if (!cancelled) setLatencyMs(Math.round(t1 - t0))
      })
    }
    ping()
    timerRef.current = window.setInterval(ping, intervalMs)
    return () => {
      cancelled = true
      if (timerRef.current) window.clearInterval(timerRef.current)
    }
  }, [socket, intervalMs])

  return { latencyMs }
}


