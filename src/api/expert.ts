import { useEffect, useState } from 'react'
import type { Expert } from './types'

let current = ''
const listeners = new Set<(name: string) => void>()

export function rememberExpert(expert: Expert | undefined) {
  const name = expert?.name?.trim() ?? ''
  if (!name || name === current) return
  current = name
  listeners.forEach((listener) => listener(name))
}

export function useExpertName() {
  const [name, setName] = useState(current)

  useEffect(() => {
    setName(current)
    listeners.add(setName)
    return () => {
      listeners.delete(setName)
    }
  }, [])

  return name
}
