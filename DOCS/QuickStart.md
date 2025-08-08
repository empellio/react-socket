### Quick Start

Typed setup:

```ts
// socket-types.ts
import { createSocketTypes } from '@empellio/react-socket'

type S2C = {
  'room:message': { roomId: string; message: string; userId: string; ts: number }
  'presence:update': { users: Array<{ id: string; name?: string }>; ts?: number }
}
type C2S = {
  'room:join': { roomId: string }
  'room:leave': { roomId: string }
  'room:send': { roomId: string; message: string }
}

export const api = createSocketTypes<S2C, C2S>()
```

```tsx
// App.tsx
import { api } from './socket-types'
const { SocketProvider } = api

export function App() {
  return (
    <SocketProvider
      url={import.meta.env.VITE_SOCKET_URL}
      namespace="/chat"
      getToken={async () => localStorage.getItem('token') ?? ''}
    >
      <YourApp />
    </SocketProvider>
  )
}
```

Subscribe & emit:

```tsx
import { api } from './socket-types'
const { useSocketEvent, useEmit } = api

function ChatRoom({ roomId }: { roomId: string }) {
  const { emitAck, loading } = useEmit('room:send')

  useSocketEvent('room:message', (m) => {
    if (m.roomId === roomId) console.log(m)
  })

  async function sendMessage(text: string) {
    await emitAck({ roomId, message: text }, { timeout: 8000 })
  }

  return <button onClick={() => sendMessage('Hello')} disabled={loading}>Send</button>
}
```


