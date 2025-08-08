### SSR & Safety

- No `window` access outside effects; on server the socket isn't created.
- Hooks return sensible no-op defaults on server.
- All listeners are cleaned up on unmount and when deps change.

Next.js notes:
- Place `<SocketProvider>` inside a Client Component.
- Avoid calling hooks in Server Components; pass data via props.


