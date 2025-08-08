import { useCallback, useEffect, useRef } from 'react'

export function useStableHandler<T extends (...args: any[]) => any>(handler: T | undefined) {
  const handlerRef = useRef<T | undefined>(handler)
  useEffect(() => {
    handlerRef.current = handler
  }, [handler])

  // Stable identity function that always calls the latest handler
  return useCallback((...args: any[]) => {
    return handlerRef.current?.(...(args as any))
  }, []) as T
}

