const TIER_LABEL = {
  lightning: '⚡',
  fast:      '↑↑',
  quick:     '↑',
}

export default function Feedback({ lastResult }) {
  if (!lastResult) return null
  const { correct, points, tier } = lastResult

  return (
    <div className="fixed top-5 right-4 pointer-events-none z-40">
      <div
        className={`flex items-center gap-2.5 px-4 py-2.5 rounded-2xl shadow-lg animate-toast-in ${
          correct
            ? 'bg-green-500 text-white'
            : 'bg-red-500 text-white'
        }`}
      >
        <span className="text-xl font-black leading-none">
          {correct ? '✓' : '✗'}
        </span>
        {correct ? (
          <div className="flex items-center gap-1">
            <span className="text-sm font-bold">+{points}</span>
            {tier && (
              <span className="text-sm font-bold opacity-90">
                {TIER_LABEL[tier]}
              </span>
            )}
          </div>
        ) : (
          <span className="text-sm font-bold">Wrong!</span>
        )}
      </div>
    </div>
  )
}
