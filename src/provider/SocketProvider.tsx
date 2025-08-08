import React, { useEffect, useMemo, useRef, useState } from 'react'
import { io, type Socket } from 'socket.io-client'
import { SocketContext, type SocketContextValue } from '../core/context'
import { createDebug } from '../core/debug'

export type ProviderProps = {
  url: string
  namespace?: string
  autoConnect?: boolean
  getToken?: () => Promise<string>
  auth?: Record<string, any>
  transports?: Array<'websocket' | 'polling'>
  reconnection?: boolean
  reconnectionAttempts?: number
  reconnectionDelay?: number
  reconnectionDelayMax?: number
  timeout?: number
  query?: Record<string, string>
  onConnectError?: (err: Error) => void
  onAuthError?: (err: Error) => void
  children: React.ReactNode
}

const isBrowser = typeof window !== 'undefined'

export function SocketProvider(props: ProviderProps) {
  const {
    url,
    namespace,
    autoConnect = true,
    getToken,
    auth,
    transports = ['websocket', 'polling'],
    reconnection = true,
    reconnectionAttempts = Infinity,
    reconnectionDelay,
    reconnectionDelayMax,
    timeout = 20000,
    query,
    onConnectError,
    onAuthError,
    children,
  } = props

  const [connected, setConnected] = useState(false)
  const [connecting, setConnecting] = useState(false)
  const [error, setError] = useState<Error | null>(null)
  const [latencyMs] = useState<number | null>(null)
  const [attempts, setAttempts] = useState(0)
  const [lastError, setLastError] = useState<Error | null>(null)
  const [reconnectIn, setReconnectIn] = useState<number | null>(null)

  const socketRef = useRef<Socket | null>(null)
  const mountedRef = useRef(false)
  const roomsRef = useRef<Set<string>>(new Set())
  const offlineQueueRef = useRef<Array<{ event: string; payload: any; ack?: (res?: any) => void; expiresAt: number }>>([])
  const debug = createDebug('react-socket:provider')

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
    }
  }, [])

  useEffect(() => {
    if (!isBrowser) return
    let stopped = false

    async function init() {
      setConnecting(Boolean(autoConnect))
      setError(null)

      const token = getToken ? await getToken().catch(() => '') : undefined
      const baseUrl = namespace ? `${url}${namespace}` : url

      const socket = io(baseUrl, {
        autoConnect: false,
        transports,
        reconnection,
        reconnectionAttempts,
        reconnectionDelay,
        reconnectionDelayMax,
        timeout,
        auth: { ...(auth || {}), ...(token ? { token } : {}) },
        query,
      })

      socketRef.current = socket
      // attach internal references for helpers
      ;(socket as any)._empellioRooms = roomsRef.current
      ;(socket as any)._empellioOfflineQueue = offlineQueueRef.current

      const onConnect = () => {
        if (!mountedRef.current) return
        setConnected(true)
        setConnecting(false)
        setError(null)
        setLastError(null)
        setAttempts(0)
        setReconnectIn(null)
        debug.log('connected')
        // Auto rejoin rooms
        roomsRef.current.forEach((roomId) => {
          socket.emit('room:join' as any, { roomId })
        })
        // Replay offline queue
        const now = Date.now()
        const rest: typeof offlineQueueRef.current = []
        offlineQueueRef.current.forEach((q) => {
          if (q.expiresAt < now) return
          socket.emit(q.event as any, q.payload, q.ack)
        })
        offlineQueueRef.current = rest
      }

      const onDisconnect = () => {
        if (!mountedRef.current) return
        setConnected(false)
        debug.log('disconnected')
      }

      const onConnectErrorInternal = async (err: any) => {
        if (!mountedRef.current) return
        setError(err instanceof Error ? err : new Error(String(err?.message || err)))
        setLastError(err instanceof Error ? err : new Error(String(err?.message || err)))
        setAttempts((n) => n + 1)
        onConnectError?.(err)

        // Attempt token refresh if 401-like
        const msg = String(err?.message || '')
        const code = (err && (err as any).data && (err as any).data.code) || ''
        const unauthorized = /401|unauthorized|invalid_token/i.test(`${msg} ${code}`)
        if (unauthorized && getToken) {
          try {
            const newToken = await getToken()
            // Update auth for next attempt
            ;(socket as any).auth = { ...(auth || {}), token: newToken }
            if (!socket.connected) socket.connect()
          } catch (e) {
            onAuthError?.(e as Error)
          }
        }
      }

      const onError = (err: any) => {
        if (!mountedRef.current) return
        setError(err instanceof Error ? err : new Error(String(err?.message || err)))
        setLastError(err instanceof Error ? err : new Error(String(err?.message || err)))
      }

      // Reflect Socket.IO backoff timing into reconnectIn
      const originalOn = socket.on.bind(socket)
      // Listen to internal backoff events via transport manager when available
      // Fallback: estimate using reconnectionDelay and attempts
      const updateReconnectEstimate = () => {
        if (!reconnection) return setReconnectIn(null)
        const base = reconnectionDelay ?? 1000
        const max = reconnectionDelayMax ?? 5000
        const k = attempts + 1
        const next = Math.min(base * Math.pow(2, k - 1), max)
        setReconnectIn(next)
      }

      socket.on('reconnect_attempt', () => {
        setAttempts((n) => n + 1)
        updateReconnectEstimate()
        debug.log('reconnect_attempt')
      })
      socket.on('reconnect', () => {
        setReconnectIn(null)
        debug.log('reconnected')
      })
      socket.on('reconnect_error', (e: any) => {
        setLastError(e instanceof Error ? e : new Error(String(e?.message || e)))
        updateReconnectEstimate()
        debug.log('reconnect_error', e)
      })
      socket.on('reconnect_failed', () => {
        setReconnectIn(null)
        debug.log('reconnect_failed')
      })

      socket.on('connect', onConnect)
      socket.on('disconnect', onDisconnect)
      socket.on('connect_error', onConnectErrorInternal)
      socket.on('error', onError)

      if (!stopped && autoConnect) socket.connect()

      return () => {
        socket.off('connect', onConnect)
        socket.off('disconnect', onDisconnect)
        socket.off('connect_error', onConnectErrorInternal)
        socket.off('error', onError)
        socket.disconnect()
      }
    }

    const cleanupPromise = init()

    return () => {
      stopped = true
      setConnecting(false)
      cleanupPromise.then((cleanup) => cleanup && cleanup())
      socketRef.current = null
    }
  }, [
    url,
    namespace,
    autoConnect,
    getToken,
    transports?.join(','),
    reconnection,
    reconnectionAttempts,
    reconnectionDelay,
    reconnectionDelayMax,
    timeout,
    JSON.stringify(auth || {}),
    JSON.stringify(query || {}),
  ])

  const value = useMemo<SocketContextValue>(
    () => ({
      socket: socketRef.current,
      connected,
      connecting,
      error,
      latencyMs,
      attempts,
      lastError,
      reconnectIn,
    }),
    [connected, connecting, error, latencyMs, attempts, lastError, reconnectIn]
  )

  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>
}

