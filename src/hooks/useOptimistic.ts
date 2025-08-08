import { useRef } from 'react'
import { useSocket } from './useSocket'

export function useOptimistic<T>(selector: () => [T, (next: T) => void]) {
  const [state, setState] = selector()
  const prevRef = useRef<T | null>(null)

  const { socket } = useSocket()

  return function optimistic<EventName extends string, Payload = any>(
    event: EventName,
    optimisticUpdate: (payload: Payload) => T,
    rollback?: (prev: T) => void
  ) {
    async function emit(payload: Payload) {
      prevRef.current = state
      const next = optimisticUpdate(payload)
      setState(next)
      try {
        if (!socket) throw new Error('Socket not initialized')
        await new Promise<void>((resolve, reject) => {
          const timer = setTimeout(() => reject(new Error('Socket ack timeout')), 10000)
          socket.emit(event as any, payload as any, () => {
            clearTimeout(timer)
            resolve()
          })
        })
      } catch (e) {
        if (prevRef.current !== null) {
          const prev = prevRef.current as T
          if (rollback) rollback(prev)
          else setState(prev)
        }
        throw e
      } finally {
        prevRef.current = null
      }
    }

    return { emit }
  }
}


