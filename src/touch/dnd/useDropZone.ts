import { useCallback, useEffect, useRef } from 'react'
import { useLatest } from '../useLatest'
import { useDndStore, zones, type DropZoneOptions } from './dndStore'

/**
 * 드롭을 받는 영역.
 *   const { zoneProps, isOver, canDrop } = useDropZone({ id: 'board', onDrop: (e) => … })
 *   <div {...zoneProps}>…</div>
 */
export function useDropZone<T = unknown>(options: DropZoneOptions<T>) {
  const opts = useLatest(options)
  const el = useRef<HTMLElement | null>(null)
  const { id } = options

  useEffect(() => {
    const entry = { opts, getElement: () => el.current }
    zones.set(id, entry)
    return () => {
      if (zones.get(id) === entry) zones.delete(id)
    }
  }, [id, opts])

  const isOver = useDndStore((s) => s.overZone === id)
  const canDrop = useDndStore(
    (s) => s.phase === 'dragging' && !!s.active && (opts.current.accepts?.(s.active.data) ?? true),
  )

  const ref = useCallback((node: HTMLElement | null) => {
    el.current = node
  }, [])

  return { isOver, canDrop, zoneProps: { ref, 'data-dropzone': id } }
}
