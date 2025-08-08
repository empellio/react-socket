import type { Socket } from 'socket.io-client'
import { SocketProvider } from '../provider/SocketProvider'
import { useSocket as baseUseSocket } from '../hooks/useSocket'
import { useSocketEvent as baseUseSocketEvent } from '../hooks/useSocketEvent'
import { useEmit as baseUseEmit } from '../hooks/useEmit'
import { useRequest as baseUseRequest } from '../hooks/useRequest'
import { useRoom as baseUseRoom } from '../hooks/useRoom'
import { usePresence as baseUsePresence } from '../hooks/usePresence'
import { useOptimistic as baseUseOptimistic } from '../hooks/useOptimistic'
import { useConnection as baseUseConnection } from '../hooks/useConnection'
import { useLatency as baseUseLatency } from '../hooks/useLatency'
import { SocketBoundary } from '../provider/SocketBoundary'

export function createSocketTypes<ServerToClient extends Record<string, any>, ClientToServer extends Record<string, any>>() {
  function useSocket(): {
    socket: Socket<ServerToClient, ClientToServer>
    connected: boolean
    connecting: boolean
    error: Error | null
    latencyMs: number | null
  } {
    return baseUseSocket() as any
  }

  function useSocketEvent<K extends keyof ServerToClient & string>(
    event: K,
    handler: (payload: ServerToClient[K]) => void,
    deps?: React.DependencyList
  ) {
    return baseUseSocketEvent<K, ServerToClient[K]>(event, handler, deps)
  }

  function useEmit<K extends keyof ClientToServer & string>(event: K) {
    return baseUseEmit<K, ClientToServer[K]>(event)
  }

  function useRequest<K extends keyof ClientToServer & string, R>(event: K, options?: { timeout?: number }) {
    return baseUseRequest<K, ClientToServer[K], R>(event, options)
  }

  function useRoom(roomId: string, options?: { autoJoin?: boolean; deps?: React.DependencyList }) {
    return baseUseRoom(roomId, options)
  }

  function usePresence() {
    return baseUsePresence()
  }

  function useOptimistic<T>(selector: () => [T, (next: T) => void]) {
    return baseUseOptimistic<T>(selector)
  }

  function useConnection() {
    return baseUseConnection()
  }

  function useLatency(intervalMs?: number) {
    return baseUseLatency(intervalMs)
  }

  return {
    SocketProvider,
    SocketBoundary,
    useSocket,
    useSocketEvent,
    useEmit,
    useRequest,
    useRoom,
    usePresence,
    useOptimistic,
    useConnection,
    useLatency,
  }
}

// Untyped default factory
export const api = createSocketTypes<Record<string, any>, Record<string, any>>()

