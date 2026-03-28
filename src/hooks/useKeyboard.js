import { useEffect, useRef } from 'react'

/**
 * useKeyboard — attaches stable global keydown listener.
 *
 * @param {{ onYes?: () => void, onNo?: () => void, onPause?: () => void, onEnter?: () => void }} handlers
 */
export function useKeyboard(handlers) {
  // Keep a ref so the event listener always sees the latest handlers
  // without needing to re-add / remove the listener on every render.
  const handlersRef = useRef(handlers)

  useEffect(() => {
    handlersRef.current = handlers
  })

  useEffect(() => {
    function onKeyDown(e) {
      if (e.repeat) return
      const tag = document.activeElement?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return

      const { onYes, onNo, onPause, onEnter } = handlersRef.current

      switch (e.key) {
        case 'ArrowLeft':
        case 'a':
        case 'A':
          e.preventDefault()
          onNo?.()
          break
        case 'ArrowRight':
        case 'd':
        case 'D':
          e.preventDefault()
          onYes?.()
          break
        case ' ':
          e.preventDefault()
          onPause?.()
          break
        case 'Enter':
          e.preventDefault()
          onEnter?.()
          break
        default:
          break
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, []) // empty deps: only attach once
}
