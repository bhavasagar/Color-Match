export default function AnswerButtons({ onNo, onYes, disabled }) {
  return (
    <div className="flex h-[68px] border-t border-gray-200 dark:border-gray-700
                    bg-white dark:bg-gray-800 flex-shrink-0">

      {/* NO */}
      <button
        onClick={onNo}
        disabled={disabled}
        aria-label="No"
        className="flex-1 flex items-center justify-center gap-3
                   text-red-600 font-bold text-xl tracking-widest
                   border-r border-gray-200 dark:border-gray-700
                   hover:bg-red-50 dark:hover:bg-red-950/40
                   active:bg-red-100 dark:active:bg-red-950/60
                   transition-colors duration-100
                   disabled:opacity-40 disabled:pointer-events-none"
      >
        <span className="hidden sm:flex items-center justify-center
                         w-6 h-6 rounded-md bg-gray-100 dark:bg-gray-700
                         text-gray-400 dark:text-gray-500
                         text-[10px] font-medium leading-none">
          ← A
        </span>
        NO
      </button>

      {/* YES */}
      <button
        onClick={onYes}
        disabled={disabled}
        aria-label="Yes"
        className="flex-1 flex items-center justify-center gap-3
                   text-green-600 font-bold text-xl tracking-widest
                   hover:bg-green-50 dark:hover:bg-green-950/40
                   active:bg-green-100 dark:active:bg-green-950/60
                   transition-colors duration-100
                   disabled:opacity-40 disabled:pointer-events-none"
      >
        YES
        <span className="hidden sm:flex items-center justify-center
                         w-6 h-6 rounded-md bg-gray-100 dark:bg-gray-700
                         text-gray-400 dark:text-gray-500
                         text-[10px] font-medium leading-none">
          D →
        </span>
      </button>

    </div>
  )
}
