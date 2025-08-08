### Auth & Token Refresh

If `getToken` is provided, the provider calls it on connect and includes `{ token }` inside `auth`.

On `connect_error` that looks like 401/unauthorized/invalid_token, the provider calls `getToken()` again and retries connect. If refresh fails, `onAuthError` is called and the error state is exposed via `useConnection()`.

Recommendations:
- Keep `getToken()` fast and side-effect free (just read from storage or call a single refresh endpoint).
- Consider expiring tokens slightly earlier than server to reduce 401 loops.
- On the server, return structured errors to make detection robust.


