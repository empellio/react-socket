import React from 'react'
import { describe, it, expect } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { SocketProvider, useOptimistic } from '../src'

function Wrapper({ children }: { children: React.ReactNode }) {
  return (
    <SocketProvider url="http://localhost:0" autoConnect={false}>
      {children}
    </SocketProvider>
  )
}

describe('optimistic helper', () => {
  it('returns an emit function', () => {
    const list: string[] = []
    const set = (next: string[]) => {
      list.splice(0, list.length, ...next)
    }
    const { result } = renderHook(() => useOptimistic(() => [list, set]), {
      wrapper: Wrapper,
    })
    const optimistic = result.current
    const { emit } = optimistic('noop' as any, ({ x }: any) => [...list, x])
    expect(typeof emit).toBe('function')
  })
})


