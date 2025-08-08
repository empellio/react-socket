import { useSocket } from './useSocket'

export function useConnection() {
  const { connected, connecting, error, latencyMs, attempts, lastError, reconnectIn } = useSocket() as any
  return {
    connected,
    connecting,
    attempts: attempts ?? 0,
    lastError: (lastError as Error | null) ?? error ?? null,
    reconnectIn: reconnectIn ?? null,
    latencyMs: latencyMs ?? null,
  }
}


