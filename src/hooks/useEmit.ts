import { useCallback, useState } from 'react'
import { useSocket } from './useSocket'

export function useEmit<EventName extends string, Payload = any>(event: EventName) {
  const { socket } = useSocket()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  const emit = useCallback(
    (payload: Payload) => {
      setError(null)
      if (!socket || !socket.connected) {
        // enqueue offline if provider attached queue reference
        try {
          const queue: Array<any> | undefined = (socket as any)?._empellioOfflineQueue
          if (queue) queue.push({ event, payload, expiresAt: Date.now() + 30000 })
        } catch {}
        return
      }
      socket.emit(event as any, payload as any)
    },
    [socket, event]
  )

  const emitAck = useCallback(
    async <R = unknown>(payload: Payload, opts?: { timeout?: number; signal?: AbortSignal }): Promise<R> => {
      if (!socket) throw new Error('Socket not initialized')
      setLoading(true)
      setError(null)

      const timeout = opts?.timeout ?? 10000
      let abortListener: (() => void) | null = null

      try {
        const result = await new Promise<R>((resolve, reject) => {
          const timer = setTimeout(() => {
            reject(new Error('Socket ack timeout'))
          }, timeout)

          const ack = (response: any) => {
            clearTimeout(timer)
            resolve(response as R)
          }

          if (opts?.signal) {
            const onAbort = () => {
              clearTimeout(timer)
              reject(new Error('Aborted'))
            }
            abortListener = onAbort
            if (opts.signal.aborted) return onAbort()
            opts.signal.addEventListener('abort', onAbort, { once: true })
          }

          // socket.io client has .timeout but we keep generic
          if (!socket || !socket.connected) {
            reject(new Error('Socket not connected'))
            return
          }
          socket.emit(event as any, payload as any, ack as any)
        })

        return result
      } catch (e: any) {
        const err = e instanceof Error ? e : new Error(String(e))
        setError(err)
        throw err
      } finally {
        setLoading(false)
        if (opts?.signal && abortListener) {
          opts.signal.removeEventListener('abort', abortListener)
        }
      }
    },
    [socket, event]
  )

  return { emit, emitAck, loading, error }
}

