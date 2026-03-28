import { useEffect, useRef } from 'react'
import { useState } from 'react'
import { COLORS } from '../../utils/config.js'
import { GAME_TIME } from '../../utils/config.js'

function formatDate(iso) {
  try {
    return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
  } catch {
    return '—'
  }
}

// ── Timeline graph ────────────────────────────────────────────────────────────
function TimelineGraph({ timelineData }) {
  const W          = 280
  const BAR_H      = 18
  const TICK_Y     = BAR_H + 6
  const SVG_H      = TICK_Y + 12
  const totalMs    = GAME_TIME * 1000
  const tickSecs   = [0, 10, 20, 30, 40, 45]

  return (
    <div className="w-full bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm p-4">
      <p className="text-[11px] font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-3">
        Timeline
      </p>

      <svg
        viewBox={`0 0 ${W} ${SVG_H}`}
        width="100%"
        preserveAspectRatio="none"
        style={{ height: SVG_H }}
        overflow="visible"
      >
        {/* Baseline */}
        <rect x={0} y={BAR_H / 2 - 0.5} width={W} height={1} fill="currentColor"
              className="text-gray-200 dark:text-gray-600" />

        {/* Tick marks + labels */}
        {tickSecs.map(s => {
          const x = (s / 45) * W
          return (
            <g key={s}>
              <line x1={x} y1={0} x2={x} y2={BAR_H}
                    stroke="currentColor"
                    className="text-gray-200 dark:text-gray-600"
                    strokeWidth={1} />
              <text x={x} y={SVG_H} textAnchor="middle"
                    fontSize={7} fill="currentColor"
                    className="text-gray-400 dark:text-gray-500">
                {s}s
              </text>
            </g>
          )
        })}

        {/* Answer bars */}
        {timelineData.map((entry, i) => {
          const x = Math.min((entry.t / totalMs) * W, W - 1)
          return (
            <rect
              key={i}
              x={x - 1.5}
              y={0}
              width={3}
              height={BAR_H}
              rx={1.5}
              fill={entry.correct ? '#22c55e' : '#ef4444'}
              opacity={0.9}
            />
          )
        })}
      </svg>

      {/* Legend */}
      <div className="flex items-center gap-4 mt-2">
        <span className="flex items-center gap-1.5 text-[10px] text-gray-400 dark:text-gray-500">
          <span className="w-2.5 h-2.5 rounded-sm bg-green-500 inline-block" /> Correct
        </span>
        <span className="flex items-center gap-1.5 text-[10px] text-gray-400 dark:text-gray-500">
          <span className="w-2.5 h-2.5 rounded-sm bg-red-500 inline-block" /> Wrong
        </span>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────

export default function GameOver({ finalData, score, maxStreak, correctCount, totalCount, timelineData = [], onRestart }) {
  const [displayed, setDisplayed] = useState(0)
  const rafRef = useRef(null)

  useEffect(() => {
    if (!score) return
    let start = null
    const duration = 700
    const tick = (ts) => {
      if (!start) start = ts
      const progress = Math.min((ts - start) / duration, 1)
      const eased    = 1 - Math.pow(1 - progress, 3)
      setDisplayed(Math.round(score * eased))
      if (progress < 1) rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafRef.current)
  }, [score])

  const highScore   = finalData?.highScore ?? 0
  const games       = finalData?.games     ?? []
  const isNewHigh   = games.length > 1 && score === highScore
  const bestGame    = games.slice(1).reduce((best, g) => (g.correctCount ?? 0) > (best?.correctCount ?? 0) ? g : best, null)
  const bestCorrect = bestGame?.correctCount ?? 0
  const bestTotal   = bestGame?.totalCount   ?? 0

  const total    = totalCount ?? 0
  const correct  = correctCount ?? 0
  const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0

  return (
    <div className="h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-6 overflow-y-auto">
      <div className="w-full max-w-xs flex flex-col items-center gap-5">

        {/* Colour dots */}
        <div className="flex gap-2.5">
          {COLORS.map(c => (
            <div key={c.name} className="w-4 h-4 rounded-full" style={{ background: c.hex }} />
          ))}
        </div>

        {/* Score */}
        <div className="text-center">
          <p className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-1">
            Final Score
          </p>
          <p className="text-8xl font-black text-gray-900 dark:text-white leading-none tabular-nums">
            {displayed}
          </p>
        </div>

        {/* New high score badge */}
        {isNewHigh && (
          <div className="animate-bounce-in">
            <span className="inline-flex items-center gap-1.5 px-4 py-1.5
                             bg-amber-50 dark:bg-amber-950/50
                             border border-amber-200 dark:border-amber-800
                             text-amber-700 dark:text-amber-400
                             rounded-full text-sm font-semibold">
              New High Score!
            </span>
          </div>
        )}

        {/* Timeline graph */}
        {timelineData.length > 0 && (
          <TimelineGraph timelineData={timelineData} />
        )}

        {/* Stats grid */}
        <div className="grid grid-cols-2 gap-3 w-full">
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm p-4 text-center">
            <p className="text-[11px] font-medium text-gray-400 dark:text-gray-500 uppercase tracking-wide mb-1">
              Correct
            </p>
            <p className="text-3xl font-black tabular-nums">
              <span className="text-green-500">{correct}</span>
              <span className="text-gray-300 dark:text-gray-600 font-bold text-2xl">/</span>
              <span className="text-gray-900 dark:text-white">{total}</span>
            </p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm p-4 text-center">
            <p className="text-[11px] font-medium text-gray-400 dark:text-gray-500 uppercase tracking-wide mb-1">
              Accuracy
            </p>
            <p className={`text-3xl font-black ${
              accuracy >= 80 ? 'text-green-500' :
              accuracy >= 60 ? 'text-amber-500' : 'text-red-500'
            }`}>{accuracy}%</p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm p-4 text-center">
            <p className="text-[11px] font-medium text-gray-400 dark:text-gray-500 uppercase tracking-wide mb-1">
              Best Streak
            </p>
            <p className="text-3xl font-black text-gray-900 dark:text-white">{maxStreak}</p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm p-4 text-center">
            <p className="text-[11px] font-medium text-gray-400 dark:text-gray-500 uppercase tracking-wide mb-1">
              High Score
            </p>
            <p className="text-3xl font-black text-gray-900 dark:text-white">{highScore}</p>
          </div>
          {bestCorrect > 0 && (
            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm p-4 text-center">
              <p className="text-[11px] font-medium text-gray-400 dark:text-gray-500 uppercase tracking-wide mb-1">
                Best Correct
              </p>
              <p className="text-3xl font-black tabular-nums">
                <span className="text-green-500">{bestCorrect}</span>
                <span className="text-gray-300 dark:text-gray-600 font-bold text-2xl">/</span>
                <span className="text-gray-900 dark:text-white">{bestTotal || '—'}</span>
              </p>
            </div>
          )}
        </div>

        {/* Recent game history */}
        {games.length > 1 && (
          <div className="w-full">
            <p className="text-[11px] font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-2">
              Recent
            </p>
            <div className="flex flex-col gap-1.5">
              {games.slice(1, 4).map((g, i) => (
                <div
                  key={i}
                  className="flex justify-between items-center px-4 py-2.5
                             bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm"
                >
                  <span className="text-sm text-gray-400 dark:text-gray-500">{formatDate(g.date)}</span>
                  <div className="flex items-center gap-3">
                    {g.totalCount > 0 && (
                      <span className="text-xs text-gray-300 dark:text-gray-600">
                        {Math.round((g.correctCount / g.totalCount) * 100)}%
                      </span>
                    )}
                    <span className="text-xs text-gray-300 dark:text-gray-600">streak {g.maxStreak}</span>
                    <span className="font-semibold text-gray-700 dark:text-gray-300">{g.score}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Play again */}
        <button
          onClick={onRestart}
          className="w-full py-4 bg-gray-900 dark:bg-white
                     text-white dark:text-gray-900
                     font-bold text-lg rounded-2xl
                     hover:bg-gray-700 dark:hover:bg-gray-100
                     active:scale-[0.98] transition-all duration-150"
        >
          PLAY AGAIN
        </button>

        <p className="text-xs text-gray-400 dark:text-gray-600">Press Enter to restart</p>

      </div>
    </div>
  )
}
