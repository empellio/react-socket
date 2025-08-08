import { useContext } from 'react'
import { SocketContext } from '../core/context'

export function useSocket() {
  const ctx = useContext(SocketContext)
  return (
    ctx || {
      socket: null as any,
      connected: false,
      connecting: false,
      error: null,
      latencyMs: null,
      attempts: 0,
      lastError: null,
      reconnectIn: null,
    }
  )
}

