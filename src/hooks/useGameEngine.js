import { useReducer, useState, useRef, useEffect, useCallback } from 'react'
import { generateRound, getMultiplier, calcPoints, speedTier } from '../utils/gameLogic.js'
import { saveScore } from '../utils/scoreStorage.js'
import { GAME_TIME, DOTS_PER_LEVEL, CONSECUTIVE_WRONG_TOOLTIP } from '../utils/config.js'

// ─── Reducer ──────────────────────────────────────────────────────────────────

const initialGS = {
  score: 0,
  streak: 0,
  correctCount: 0,
  totalCount: 0,
  consecutiveWrong: 0,
  round: generateRound(0, []),
  lastResult: null,
  lastAnswers: [],   // tracks recent YES/NO outcomes for balanced distribution
}

let resultIdCounter = 0

function gameReducer(state, action) {
  switch (action.type) {
    case 'START':
      return { ...initialGS, round: generateRound(0, []), lastResult: null }

    case 'CORRECT': {
      const points      = calcPoints(state.streak, action.reactionMs)
      const tier        = speedTier(action.reactionMs)
      const newStreak   = state.streak + 1
      const newDiff     = getMultiplier(newStreak)
      // Track the round's YES/NO answer — NOT whether the user was correct.
      // pickAnswer balances YES/NO distribution; it must not be skewed by performance.
      const newAnswers  = [...state.lastAnswers, state.round.answer].slice(-10)
      return {
        ...state,
        score:            state.score + points,
        streak:           newStreak,
        correctCount:     state.correctCount + 1,
        totalCount:       state.totalCount + 1,
        consecutiveWrong: 0,
        round:            generateRound(newDiff, newAnswers),
        lastResult:       { correct: true, points, tier, id: ++resultIdCounter },
        lastAnswers:      newAnswers,
      }
    }

    case 'WRONG': {
      const newStreak      = Math.max(0, state.streak - 1)
      const newDiff        = getMultiplier(newStreak)
      const rawConsec      = state.consecutiveWrong + 1
      const newConsecWrong = action.resetConsecWrong ? 0 : rawConsec
      const newAnswers     = [...state.lastAnswers, state.round.answer].slice(-10)
      return {
        ...state,
        streak:           newStreak,
        totalCount:       state.totalCount + 1,
        consecutiveWrong: newConsecWrong,
        round:            generateRound(newDiff, newAnswers),
        lastResult:       { correct: false, points: 0, tier: null, id: ++resultIdCounter },
        lastAnswers:      newAnswers,
      }
    }

    default:
      return state
  }
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useGameEngine() {
  const [gs, dispatch]            = useReducer(gameReducer, initialGS)
  const [phase, setPhase]         = useState('idle')
  const [timeLeft, setTimeLeft]   = useState(GAME_TIME)
  const [showTooltip, setShowTooltip] = useState(false)
  const [finalData, setFinalData] = useState(null)
  const [timelineData, setTimelineData] = useState([])

  // Refs for stale-closure safety inside setInterval / effects
  const phaseRef        = useRef(phase)
  const gsRef           = useRef(gs)
  const timerRef        = useRef(null)
  const tooltipTimerRef = useRef(null)
  const gameEndedRef    = useRef(false)
  // Tracks when the current round was shown — used to compute reaction time
  const roundStartRef   = useRef(Date.now())
  // Tracks when the game started — used to place answers on the 45s timeline
  const gameStartRef    = useRef(Date.now())

  phaseRef.current = phase
  gsRef.current    = gs

  // ── Timer tick ──────────────────────────────────────────────────────────────
  useEffect(() => {
    if (phase !== 'playing') return

    gameEndedRef.current = false
    timerRef.current = setInterval(() => {
      if (phaseRef.current !== 'playing') return
      setTimeLeft(prev => (prev > 0 ? prev - 1 : 0))
    }, 1000)

    return () => clearInterval(timerRef.current)
  }, [phase])

  // ── End game when timeLeft hits 0 ──────────────────────────────────────────
  useEffect(() => {
    if (phase !== 'playing' || timeLeft > 0 || gameEndedRef.current) return
    gameEndedRef.current = true
    clearInterval(timerRef.current)
    const { score, streak, correctCount, totalCount } = gsRef.current
    const data = saveScore({ score, maxStreak: streak, correctCount, totalCount })
    setFinalData(data)
    setPhase('gameover')
  }, [timeLeft, phase])

  // ── Tooltip helper ─────────────────────────────────────────────────────────
  function triggerTooltip() {
    clearTimeout(tooltipTimerRef.current)
    setShowTooltip(true)
    tooltipTimerRef.current = setTimeout(() => setShowTooltip(false), 1200)
  }

  // ── Actions ────────────────────────────────────────────────────────────────
  const startGame = useCallback(() => {
    clearInterval(timerRef.current)
    gameStartRef.current  = Date.now()
    roundStartRef.current = Date.now()
    dispatch({ type: 'START' })
    setTimeLeft(GAME_TIME)
    setFinalData(null)
    setTimelineData([])
    setShowTooltip(false)
    setPhase('playing')
    setTimeout(triggerTooltip, 150)
  }, [])

  const submitAnswer = useCallback((userYes) => {
    if (phaseRef.current !== 'playing') return
    const { round, consecutiveWrong } = gsRef.current
    const correct = userYes === round.answer

    // Capture reaction time before any state update, then reset for next round
    const now        = Date.now()
    const reactionMs = now - roundStartRef.current
    const elapsedMs  = now - gameStartRef.current
    roundStartRef.current = now

    setTimelineData(prev => [...prev, { t: elapsedMs, correct }])

    if (correct) {
      dispatch({ type: 'CORRECT', reactionMs })
    } else {
      const newConsecWrong   = consecutiveWrong + 1
      const resetConsecWrong = newConsecWrong >= CONSECUTIVE_WRONG_TOOLTIP
      if (resetConsecWrong) triggerTooltip()
      dispatch({ type: 'WRONG', resetConsecWrong })
    }
  }, [])

  const togglePause = useCallback(() => {
    setPhase(prev => {
      if (prev === 'playing') {
        // Pausing — don't count pause time toward reaction speed
        roundStartRef.current = 0
        return 'paused'
      }
      if (prev === 'paused') {
        // Resuming — reset round timer so pause doesn't penalise speed score
        roundStartRef.current = Date.now()
        return 'playing'
      }
      return prev
    })
  }, [])

  // ── Derived values ─────────────────────────────────────────────────────────
  const multiplier   = getMultiplier(gs.streak)
  const levelBase    = multiplier * DOTS_PER_LEVEL
  const dotsProgress = Math.min(gs.streak - levelBase, DOTS_PER_LEVEL)

  return {
    phase,
    gs,
    timeLeft,
    multiplier,
    dotsProgress,
    showTooltip,
    finalData,
    timelineData,
    startGame,
    submitAnswer,
    togglePause,
  }
}
