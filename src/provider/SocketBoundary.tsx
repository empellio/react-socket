import React from 'react'
import { useConnection } from '../hooks/useConnection'

export function SocketBoundary({
  children,
  fallback,
}: {
  children: React.ReactNode
  fallback?: (state: { connecting: boolean; reconnectIn: number | null; attempts: number; lastError: Error | null }) => React.ReactNode
}) {
  const { connected, connecting, reconnectIn, attempts, lastError } = useConnection()
  if (!connected && fallback) {
    return <>{fallback({ connecting, reconnectIn, attempts, lastError })}</>
  }
  return <>{children}</>
}


