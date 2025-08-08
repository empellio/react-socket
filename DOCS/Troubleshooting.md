### Troubleshooting

Common issues and fixes:

- Not connecting in dev
  - Check CORS on the Socket.IO server and correct `url`/`namespace`.
- Auth 401 loop
  - Ensure `getToken()` returns a fresh token; handle refresh race properly on the client.
- Ack timeout
  - Increase `timeout` or debug server ack handler path.
- Memory leaks / duplicate handlers
  - Ensure `useSocketEvent` `deps` is stable; avoid recreating handler each render.
- Proxy / reverse proxy
  - Verify WebSocket upgrade is allowed; fallback to polling by setting `transports`.

Enable debugging:

```js
localStorage.setItem('empellio:debug', 'react-socket:*')
```


