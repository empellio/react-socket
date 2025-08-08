export function createDebug(namespace: string) {
  const enabled = typeof window !== 'undefined' && /(^|,)react-socket:\*($|,)/.test(localStorage.getItem('empellio:debug') || '')
  return {
    log: (...args: any[]) => {
      if (enabled) console.log(`[${namespace}]`, ...args)
    },
  }
}


