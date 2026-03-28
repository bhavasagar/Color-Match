import HUD           from '../HUD/HUD.jsx'
import CardArea      from '../CardArea/CardArea.jsx'
import AnswerButtons from '../AnswerButtons/AnswerButtons.jsx'
import Feedback      from '../Feedback/Feedback.jsx'
import { GAME_TIME } from '../../utils/config.js'

export default function GameScreen({ engine, onAnswer }) {
  const {
    phase, gs, timeLeft,
    multiplier, dotsProgress,
    showTooltip, togglePause,
  } = engine

  const isPaused = phase === 'paused'
  const progress = timeLeft / GAME_TIME

  // Timer bar colour: green → amber → red as time decreases
  const timerColor =
    progress > 0.5  ? '#16A34A' :
    progress > 0.25 ? '#D97706' :
                      '#DC2626'

  return (
    <div className="h-screen bg-gray-50 dark:bg-gray-900 flex flex-col relative overflow-hidden">

      {/* Thin timer bar at top */}
      <div className="h-1 bg-gray-200 dark:bg-gray-700 flex-shrink-0">
        <div
          className="h-full"
          style={{
            width: `${progress * 100}%`,
            background: timerColor,
            transition: 'width 1s linear, background 1.5s linear',
          }}
        />
      </div>

      {/* HUD: time | streak | score */}
      <HUD
        timeLeft={timeLeft}
        score={gs.score}
        multiplier={multiplier}
        dotsProgress={dotsProgress}
      />

      {/* Cards area */}
      <div className="flex-1 flex flex-col items-center justify-center gap-4 px-5 pb-2 min-h-0">
        <p className="text-xs font-medium text-gray-400 dark:text-gray-500 tracking-wide text-center">
          Does the meaning match the text color?
        </p>
        <CardArea round={gs.round} showTooltip={showTooltip} />
      </div>

      {/* Floating answer feedback */}
      {gs.lastResult && (
        <Feedback key={gs.lastResult.id} lastResult={gs.lastResult} />
      )}

      {/* NO / YES buttons */}
      <AnswerButtons
        onNo={() => onAnswer(false)}
        onYes={() => onAnswer(true)}
        disabled={isPaused}
      />

      {/* Pause overlay */}
      {isPaused && (
        <div className="absolute inset-0 bg-white/90 dark:bg-gray-900/90 backdrop-blur-sm
                        flex flex-col items-center justify-center gap-6 z-50">
          <p className="text-3xl font-black text-gray-900 dark:text-white tracking-widest">PAUSED</p>
          <button
            onClick={togglePause}
            className="px-10 py-3 bg-gray-900 dark:bg-white
                       text-white dark:text-gray-900
                       font-bold rounded-2xl
                       hover:bg-gray-700 dark:hover:bg-gray-100
                       active:scale-95 transition-all"
          >
            RESUME
          </button>
          <p className="text-xs text-gray-400 dark:text-gray-500">Press Space to resume</p>
        </div>
      )}

    </div>
  )
}
