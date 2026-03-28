import { getScores } from '../../utils/scoreStorage.js'
import { COLORS } from '../../utils/config.js'

export default function StartScreen({ onPlay }) {
  const { highScore } = getScores()

  return (
    <div className="h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-6">
      <div className="w-full max-w-xs flex flex-col items-center gap-8">

        {/* Colour dots */}
        <div className="flex gap-2.5">
          {COLORS.map(c => (
            <div
              key={c.name}
              className="w-5 h-5 rounded-full"
              style={{ background: c.hex }}
            />
          ))}
        </div>

        {/* Title */}
        <div className="text-center">
          <h1 className="text-5xl font-black tracking-tight text-gray-900 dark:text-white leading-none">
            COLOR<br />MATCH
          </h1>
          <p className="mt-4 text-sm text-gray-500 dark:text-gray-400 leading-relaxed">
            Does the{' '}
            <span className="font-semibold text-gray-700 dark:text-gray-200">meaning</span>{' '}
            of the top word match the{' '}
            <span className="font-semibold text-gray-700 dark:text-gray-200">text color</span>{' '}
            of the bottom word?
          </p>
        </div>

        {/* High score badge */}
        {highScore > 0 && (
          <div className="flex items-center gap-2 px-4 py-2
                          bg-white dark:bg-gray-800
                          rounded-full border border-gray-200 dark:border-gray-700 shadow-sm">
            <span className="text-xs font-medium text-gray-400 dark:text-gray-500 uppercase tracking-wide">
              Best
            </span>
            <span className="text-lg font-black text-gray-900 dark:text-white">{highScore}</span>
          </div>
        )}

        {/* Play button */}
        <button
          onClick={onPlay}
          className="w-full py-4 bg-gray-900 dark:bg-white
                     text-white dark:text-gray-900
                     font-bold text-lg rounded-2xl
                     hover:bg-gray-700 dark:hover:bg-gray-100
                     active:scale-[0.98] transition-all duration-150"
        >
          PLAY
        </button>

        {/* Keyboard hints */}
        <p className="text-xs text-gray-400 dark:text-gray-600 text-center">
          ← N = NO &nbsp;·&nbsp; Y → = YES &nbsp;·&nbsp; Space = pause
        </p>

      </div>
    </div>
  )
}
