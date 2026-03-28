import { useCallback, useMemo, useRef, useEffect } from 'react'
import { useGameEngine } from './hooks/useGameEngine.js'
import { useAudio }      from './hooks/useAudio.js'
import { useKeyboard }   from './hooks/useKeyboard.js'
import { useTheme }      from './hooks/useTheme.js'
import { useAuth }       from './contexts/AuthContext.jsx'
import { api }           from './api/client.js'
import HomePage    from './pages/HomePage.jsx'
import GameScreen  from './components/GameScreen/GameScreen.jsx'
import GameOver    from './components/GameOver/GameOver.jsx'
import ThemeToggle from './components/ThemeToggle/ThemeToggle.jsx'

export default function App() {
  const engine = useGameEngine()
  const audio  = useAudio()
  const { theme, toggleTheme } = useTheme()
  const { user } = useAuth()

  const { phase, gs, startGame, submitAnswer, togglePause } = engine

  // Sync completed game to backend when user is logged in
  const prevPhaseRef = useRef(phase)
  useEffect(() => {
    if (prevPhaseRef.current === 'playing' && phase === 'gameover' && user) {
      const game = engine.finalData?.games?.[0]
      if (game) {
        api.saveScore(game.score, game.maxStreak).catch(() => {})
      }
    }
    prevPhaseRef.current = phase
  }, [phase, user, engine.finalData])

  const handleAnswer = useCallback((userYes) => {
    if (phase !== 'playing') return
    const correct = userYes === gs.round?.answer
    if (correct) audio.playCorrect()
    else         audio.playWrong()
    submitAnswer(userYes)
  }, [phase, gs.round?.answer, audio, submitAnswer])

  const handleStart = useCallback(() => {
    audio.unlock()
    startGame()
  }, [audio, startGame])

  const keyHandlers = useMemo(() => ({
    onYes:   () => handleAnswer(true),
    onNo:    () => handleAnswer(false),
    onPause: () => togglePause(),
    onEnter: () => {
      if (phase === 'idle' || phase === 'gameover') handleStart()
    },
  }), [handleAnswer, togglePause, phase, handleStart])

  useKeyboard(keyHandlers)

  return (
    <div className="h-screen overflow-hidden select-none">
      <ThemeToggle theme={theme} onToggle={toggleTheme} />

      {phase === 'idle' && <HomePage onPlay={handleStart} />}

      {(phase === 'playing' || phase === 'paused') && (
        <GameScreen engine={engine} onAnswer={handleAnswer} />
      )}

      {phase === 'gameover' && (
        <GameOver
          finalData={engine.finalData}
          score={gs.score}
          maxStreak={gs.streak}
          correctCount={gs.correctCount}
          totalCount={gs.totalCount}
          timelineData={engine.timelineData}
          onRestart={handleStart}
        />
      )}
    </div>
  )
}
