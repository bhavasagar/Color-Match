// Colors — hex is a CSS variable reference so both themes resolve automatically
export const COLORS = [
  { name: 'red',    hex: 'var(--c-red)'    },
  { name: 'yellow', hex: 'var(--c-yellow)' },
  { name: 'green',  hex: 'var(--c-green)'  },
  { name: 'blue',   hex: 'var(--c-blue)'   },
]

export const GAME_TIME = 45
export const BASE_SCORE = 10
export const DOTS_PER_LEVEL = 4
export const CONSECUTIVE_WRONG_TOOLTIP = 4

// Ascending order — getMultiplier iterates and keeps latest match
export const MULTIPLIER_THRESHOLDS = [
  { min: 0,  mult: 0  },
  { min: 4,  mult: 1  },
  { min: 8,  mult: 2  },
  { min: 12, mult: 3  },
  { min: 16, mult: 4  },
  { min: 20, mult: 5  },
  { min: 24, mult: 6  },
  { min: 28, mult: 7  },
  { min: 32, mult: 8  },
  { min: 36, mult: 9  },
  { min: 40, mult: 10 },
]
