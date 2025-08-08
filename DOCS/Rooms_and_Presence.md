### Rooms & Presence

#### Rooms

`useRoom(roomId, { autoJoin, deps })` handles join/leave and tracks `inRoom`.

- Emits `room:join`/`room:leave` with ack callback.
- Remembers joined rooms and auto-rejoins them after reconnect.

```tsx
const { inRoom, join, leave } = useRoom(roomId, { autoJoin: true, deps: [roomId] })
```

#### Presence

`usePresence()` listens to `presence:update` and exposes `users` and `lastUpdate`.

```tsx
const { users } = usePresence()
```

Presence schema is not imposed by the library; shape your payloads to match your app.


