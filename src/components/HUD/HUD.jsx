import { DOTS_PER_LEVEL } from '../../utils/config.js'

// Dot colour per multiplier level: inactive → ×1 → … → ×10
const DOT_COLORS = [null, '#D97706', '#EA580C', '#DC2626', '#B91C1C', '#9F1239', '#BE185D', '#A21CAF', '#7E22CE', '#6D28D9', '#4338CA']

export default function HUD({ timeLeft, score, multiplier, dotsProgress }) {
  const mins   = Math.floor(timeLeft / 60)
  const secs   = timeLeft % 60
  const urgent = timeLeft <= 10
  const dotColor = DOT_COLORS[multiplier] ?? null

  return (
    <div className="flex items-center justify-between px-5 py-3 flex-shrink-0">

      {/* Timer */}
      <span
        className={`font-mono text-2xl font-bold tabular-nums transition-colors ${
          urgent ? 'text-red-600' : 'text-gray-900 dark:text-white'
        }`}
      >
        {mins}:{String(secs).padStart(2, '0')}
      </span>

      {/* Streak dots + multiplier */}
      <div className="flex items-center gap-1.5">
        {Array.from({ length: DOTS_PER_LEVEL }).map((_, i) => (
          <div
            key={i}
            className="w-2.5 h-2.5 rounded-full transition-all duration-300"
            style={{
              background: i < dotsProgress && dotColor ? dotColor : 'var(--dot-inactive)',
              boxShadow:  i < dotsProgress && dotColor ? `0 0 5px ${dotColor}` : 'none',
            }}
          />
        ))}
        <span className="ml-1 text-sm font-semibold text-gray-400 dark:text-gray-500 tabular-nums">
          ×{multiplier}
        </span>
      </div>

      {/* Score */}
      <span className="font-mono text-2xl font-bold tabular-nums text-gray-900 dark:text-white">
        {score}
      </span>

    </div>
  )
}
