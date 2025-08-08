import React, { useEffect } from 'react'
import { useSocket } from './useSocket'
import { useStableHandler } from '../core/useStableHandler'

export function useSocketEvent<EventName extends string, Payload = any>(
  event: EventName,
  handler: (payload: Payload) => void,
  deps: React.DependencyList = []
) {
  const { socket } = useSocket()
  const stableHandler = useStableHandler(handler)

  useEffect(() => {
    if (!socket) return
    socket.on(event as any, stableHandler as any)
    return () => {
      socket.off(event as any, stableHandler as any)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [socket, event, ...deps])
}

