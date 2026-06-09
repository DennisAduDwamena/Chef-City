import { useState, useCallback } from 'react'

export interface UndoRedoState<T> {
  state: T
  set: (newState: T | ((prev: T) => T)) => void
  undo: () => void
  redo: () => void
  canUndo: boolean
  canRedo: boolean
  reset: (newState: T) => void
  version: number
}

export function useUndoRedo<T>(initialState: T): UndoRedoState<T> {
  const [[history, index], setInternal] = useState<[T[], number]>([[initialState], 0])

  const state = history[index]

  const set = useCallback((newState: T | ((prev: T) => T)) => {
    setInternal(([prevHistory, prevIndex]) => {
      const current = prevHistory[prevIndex]
      const resolved = typeof newState === 'function'
        ? (newState as (prev: T) => T)(current)
        : newState
      const newHistory = prevHistory.slice(0, prevIndex + 1)
      newHistory.push(resolved)
      return [newHistory, newHistory.length - 1]
    })
  }, [])

  const undo = useCallback(() => {
    setInternal(([h, i]) => i > 0 ? [h, i - 1] : [h, i])
  }, [])

  const redo = useCallback(() => {
    setInternal(([h, i]) => i < h.length - 1 ? [h, i + 1] : [h, i])
  }, [])

  const reset = useCallback((newState: T) => {
    setInternal([[newState], 0])
  }, [])

  return {
    state,
    set,
    undo,
    redo,
    canUndo: index > 0,
    canRedo: index < history.length - 1,
    reset,
    version: index,
  }
}
