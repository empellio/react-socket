import React, { useCallback, useEffect, useState } from 'react'
import { useSocket } from './useSocket'

export function useRoom(roomId: string, options?: { autoJoin?: boolean; deps?: React.DependencyList }) {
  const { socket, connected } = useSocket()
  const [inRoom, setInRoom] = useState(false)

  const join = useCallback(async () => {
    if (!socket) return
    await new Promise<void>((resolve) => {
      socket.emit('room:join' as any, { roomId }, () => {
        setInRoom(true)
        try {
          // track room for auto-rejoin
          const rooms: Set<string> | undefined = (socket as any)?._empellioRooms
          rooms?.add(roomId)
        } catch {}
        resolve()
      })
    })
  }, [socket, roomId])

  const leave = useCallback(async () => {
    if (!socket) return
    await new Promise<void>((resolve) => {
      socket.emit('room:leave' as any, { roomId }, () => {
        setInRoom(false)
        try {
          const rooms: Set<string> | undefined = (socket as any)?._empellioRooms
          rooms?.delete(roomId)
        } catch {}
        resolve()
      })
    })
  }, [socket, roomId])

  useEffect(() => {
    if (!options?.autoJoin) return
    if (!connected) return
    let didCancel = false
    join().catch(() => void 0)
    return () => {
      if (didCancel) return
      leave().catch(() => void 0)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [connected, roomId, ...(options?.deps || [])])

  return { join, leave, inRoom }
}


