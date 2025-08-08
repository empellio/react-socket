import React from 'react'
import { useConnection } from '../hooks/useConnection'

export function SocketDevtools() {
  const { connected, connecting, attempts, reconnectIn, lastError, latencyMs } = useConnection()
  if (typeof window === 'undefined') return null
  const enabled = /(^|,)react-socket:\*($|,)/.test(localStorage.getItem('empellio:debug') || '')
  if (!enabled) return null
  return (
    <div style={{ position: 'fixed', bottom: 8, right: 8, padding: 8, background: '#111', color: '#0f0', fontFamily: 'monospace', fontSize: 12, borderRadius: 6, opacity: 0.9 }}>
      <div>connected: {String(connected)}</div>
      <div>connecting: {String(connecting)}</div>
      <div>attempts: {attempts}</div>
      <div>reconnectIn: {reconnectIn ?? '-'} ms</div>
      <div>latency: {latencyMs ?? '-'} ms</div>
      {lastError ? <div>lastError: {String(lastError.message || lastError)}</div> : null}
    </div>
  )
}


