import { useRef, useCallback } from 'react'

/**
 * useAudio — Web Audio API sounds for Color Match.
 * Returns { playCorrect, playWrong, unlock }
 * All functions are stable (useCallback with no deps).
 */
export function useAudio() {
  const ctxRef = useRef(null)

  function getCtx() {
    if (!ctxRef.current) {
      ctxRef.current = new (window.AudioContext || window.webkitAudioContext)()
    }
    return ctxRef.current
  }

  /** Unlock AudioContext on first user interaction (required by browsers). */
  const unlock = useCallback(() => {
    try {
      const ctx = getCtx()
      if (ctx.state === 'suspended') ctx.resume()
    } catch (_) {}
  }, [])

  /** Rising two-tone beep: C5 (523 Hz) → G5 (784 Hz) */
  const playCorrect = useCallback(() => {
    try {
      const ctx = getCtx()
      const t   = ctx.currentTime

      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.connect(gain)
      gain.connect(ctx.destination)

      osc.type = 'sine'
      osc.frequency.setValueAtTime(523, t)
      osc.frequency.setValueAtTime(784, t + 0.12)

      gain.gain.setValueAtTime(0.28, t)
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.35)

      osc.start(t)
      osc.stop(t + 0.35)
    } catch (_) {}
  }, [])

  /** Falling sawtooth buzz */
  const playWrong = useCallback(() => {
    try {
      const ctx = getCtx()
      const t   = ctx.currentTime

      const osc  = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.connect(gain)
      gain.connect(ctx.destination)

      osc.type = 'sawtooth'
      osc.frequency.setValueAtTime(220, t)
      osc.frequency.linearRampToValueAtTime(110, t + 0.25)

      gain.gain.setValueAtTime(0.2, t)
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.3)

      osc.start(t)
      osc.stop(t + 0.3)
    } catch (_) {}
  }, [])

  return { playCorrect, playWrong, unlock }
}
