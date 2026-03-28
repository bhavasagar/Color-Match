import { useRef, useEffect, useState } from 'react'

export default function CardArea({ round, showTooltip }) {
  const [animating, setAnimating] = useState(false)
  const prevRoundRef = useRef(round)

  // Brief flash animation whenever the round changes
  useEffect(() => {
    if (round !== prevRoundRef.current) {
      setAnimating(true)
      prevRoundRef.current = round
      const t = setTimeout(() => setAnimating(false), 180)
      return () => clearTimeout(t)
    }
  }, [round])

  const cardCls = [
    'bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-md',
    'flex items-center justify-center px-8 py-10',
    animating ? 'animate-card-flash' : '',
  ].join(' ')

  return (
    <div className="w-full max-w-sm flex flex-col gap-3">

      {/* ── Top card: MEANING (word) matters; text colour is distraction ── */}
      <div className="relative">

        {/* Tooltip: shown at start & after 4 consecutive wrongs */}
        {showTooltip && (
          <div className="absolute -top-8 left-1/2 -translate-x-1/2 z-10 animate-tooltip-show pointer-events-none">
            <span className="inline-flex items-center px-2.5 py-1
                             bg-gray-900 dark:bg-white
                             text-white dark:text-gray-900
                             text-[11px] font-medium rounded-full whitespace-nowrap">
              meaning ↓
            </span>
          </div>
        )}

        <div className={cardCls}>
          <span
            className="text-6xl font-black uppercase tracking-tight leading-none"
            style={{ color: round.topColor }}
          >
            {round.topWord}
          </span>
        </div>
      </div>

      {/* ── Bottom card: TEXT COLOUR matters; word is distraction ── */}
      <div className="relative">
        <div className={cardCls}>
          <span
            className="text-6xl font-black uppercase tracking-tight leading-none"
            style={{ color: round.botTextColor }}
          >
            {round.botWord}
          </span>
        </div>

        {showTooltip && (
          <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 z-10 animate-tooltip-show pointer-events-none">
            <span className="inline-flex items-center px-2.5 py-1
                             bg-gray-900 dark:bg-white
                             text-white dark:text-gray-900
                             text-[11px] font-medium rounded-full whitespace-nowrap">
              ↑ text color
            </span>
          </div>
        )}
      </div>

    </div>
  )
}
