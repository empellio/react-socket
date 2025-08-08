import React from 'react'
import type { Socket } from 'socket.io-client'

export type InternalSocket = Socket

export type SocketContextValue = {
  socket: InternalSocket | null
  connected: boolean
  connecting: boolean
  error: Error | null
  latencyMs: number | null
  attempts: number
  lastError: Error | null
  reconnectIn: number | null
}

export const SocketContext = React.createContext<SocketContextValue | null>(null)

