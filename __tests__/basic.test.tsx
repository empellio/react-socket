import React from 'react'
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { SocketProvider } from '../src'
import { useSocket } from '../src'
import { useEmit } from '../src'
import { useEffect } from 'react'

function Probe() {
  const { connected, connecting, error } = useSocket()
  const { emit } = useEmit('test:event')
  // call emit once to ensure it's callable even when disconnected
  useEffect(() => {
    emit({ ok: true } as any)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return (
    <div>
      <span data-testid="connected">{String(connected)}</span>
      <span data-testid="connecting">{String(connecting)}</span>
      <span data-testid="error">{error ? 'yes' : 'no'}</span>
    </div>
  )
}

describe('SocketProvider basic', () => {
  it('renders without connecting when autoConnect=false', async () => {
    render(
      <SocketProvider url="http://localhost:0" autoConnect={false}>
        <Probe />
      </SocketProvider>
    )

    expect(screen.getByTestId('connected').textContent).toBe('false')
    expect(screen.getByTestId('connecting').textContent).toBe('false')
    expect(screen.getByTestId('error').textContent).toBe('no')
  })
})


