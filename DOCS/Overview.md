### Overview

`@empellio/react-socket` provides type-safe React hooks and a provider for Socket.IO with a focus on DX and reliability: auth token refresh, auto-reconnect with metadata, rooms & presence helpers, optimistic updates, and RPC (ack) requests.

Key goals:
- Simple integration for React apps (Vite/CRA/Next.js)
- Strong TypeScript typing for server->client and client->server events
- Robust reconnect logic + token refresh
- Pleasant hooks: subscribe, emit, RPC/ack, rooms, presence, optimistic UI
- SSR-safe, no memory leaks, single socket per provider
- Small API, no magic

Core features:
- SocketProvider with config (URL, namespace, auth, reconnection/backoff)
- Hooks: useSocket, useSocketEvent, useEmit, useRequest, useRoom, usePresence, useOptimistic, useConnection, useLatency, useSubchannel
- SocketBoundary for fallback UI while reconnecting
- Devtools overlay (optional)
- Offline emit queue and auto room rejoin

Enable debug/devtools overlay in the browser console:

```js
localStorage.setItem('empellio:debug', 'react-socket:*')
```


