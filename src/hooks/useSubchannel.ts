import { useEffect } from 'react'
import { useSocket } from './useSocket'
import { useStableHandler } from '../core/useStableHandler'

// Simple subchannel filter by key. Assumes payloads carry { key } to route.
export function useSubchannel<EventName extends string, Payload extends { key: string }>(
  event: EventName,
  key: string,
  handler: (payload: Payload) => void,
  deps: React.DependencyList = []
) {
  const { socket } = useSocket()
  const stable = useStableHandler(handler)
  useEffect(() => {
    if (!socket) return
    const wrapped = (payload: any) => {
      if (payload?.key === key) stable(payload)
    }
    socket.on(event as any, wrapped as any)
    return () => socket.off(event as any, wrapped as any)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [socket, event, key, ...deps])
}


