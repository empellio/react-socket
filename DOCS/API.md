### API Reference

#### Provider

```ts
type ProviderProps = {
  url: string
  namespace?: string
  autoConnect?: boolean
  getToken?: () => Promise<string>
  auth?: Record<string, any>
  transports?: Array<'websocket'|'polling'>
  reconnection?: boolean
  reconnectionAttempts?: number
  reconnectionDelay?: number
  reconnectionDelayMax?: number
  timeout?: number
  query?: Record<string,string>
  onConnectError?: (err: Error) => void
  onAuthError?: (err: Error) => void
  children: React.ReactNode
}
```

`<SocketProvider />` initializes a single Socket.IO client for its subtree. On SSR, the socket is created lazily in effects.

`SocketBoundary` renders a fallback during reconnects/disconnects:

```tsx
<SocketBoundary fallback={({ connecting, reconnectIn }) => <div>Reconnecting in {reconnectIn}ms...</div>}>
  <App />
</SocketBoundary>
```

#### Core hooks

- `useSocket()` → `{ socket, connected, connecting, error, latencyMs, attempts, lastError, reconnectIn }`
- `useSocketEvent(event, handler, deps?)` → subscribe/unsubscribe handler
- `useEmit(event)` → `{ emit, emitAck, loading, error }`
- `useRequest(event, { timeout? })` → `{ call, loading, error }`
- `useRoom(roomId, { autoJoin?, deps? })` → `{ join, leave, inRoom }`
- `usePresence()` → `{ users, lastUpdate }`
- `useOptimistic(selector)` → returns builder `(event, optimisticUpdate, rollback?) => { emit }`
- `useConnection()` → `{ connected, connecting, attempts, lastError, reconnectIn }`
- `useLatency(intervalMs=5000)` → `{ latencyMs }`
- `useSubchannel(event, key, handler, deps?)`

#### Typed factory

```ts
export function createSocketTypes<S2C extends Record<string, any>, C2S extends Record<string, any>>()
```

Returns typed versions of the hooks bound to your event maps.


