import { useCallback, useState } from 'react'
import { useEmit } from './useEmit'

export function useRequest<EventName extends string, Payload = any, R = unknown>(
  event: EventName,
  options?: { timeout?: number }
) {
  const { emitAck } = useEmit<EventName, Payload>(event)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  const call = useCallback(
    async (payload: Payload, opts?: { signal?: AbortSignal }): Promise<R> => {
      setLoading(true)
      setError(null)
      try {
        const res = await emitAck<R>(payload as any, { timeout: options?.timeout, signal: opts?.signal })
        return res
      } catch (e: any) {
        const err = e instanceof Error ? e : new Error(String(e))
        setError(err)
        throw err
      } finally {
        setLoading(false)
      }
    },
    [emitAck, options?.timeout]
  )

  return { call, loading, error }
}


