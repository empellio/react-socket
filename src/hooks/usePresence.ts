import { useEffect, useState } from 'react'
import { useSocketEvent } from './useSocketEvent'

type PresenceUser = { id: string; name?: string; [k: string]: any }

export function usePresence() {
  const [users, setUsers] = useState<PresenceUser[]>([])
  const [lastUpdate, setLastUpdate] = useState<number | null>(null)

  useSocketEvent('presence:update' as any, (payload: any) => {
    if (payload && Array.isArray(payload.users)) setUsers(payload.users)
    setLastUpdate(Date.now())
  })

  useEffect(() => {
    // no-op
  }, [])

  return { users, lastUpdate }
}


