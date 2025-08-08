### RPC & Ack

Use `useEmit(event).emitAck(payload, { timeout, signal })` for request/response semantics.

```tsx
const { emitAck, loading, error } = useEmit('message:create')
const res = await emitAck({ roomId, text: 'Hello' }, { timeout: 8000 })
```

Convenience wrapper `useRequest(event)` keeps `loading` and `error` state:

```tsx
const { call, loading } = useRequest<'message:create', { id: string; ts: number }>('message:create', { timeout: 10000 })
const res = await call({ roomId, text: 'hello' })
```

Timeout defaults to 10s.


