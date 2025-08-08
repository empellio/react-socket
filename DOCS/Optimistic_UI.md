### Optimistic UI

`useOptimistic(selector)` returns a builder that wires optimistic updates and rollback if ack fails.

```tsx
const [list, setList] = useState<string[]>([])
const optimistic = useOptimistic(() => [list, setList])
const { emit } = optimistic('room:send', ({ message }) => [...list, message])

await emit({ roomId, message: 'Hello' })
```

Provide a custom `rollback(prev)` if your state update is more complex than simple replacement.


