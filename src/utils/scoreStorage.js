// Score storage — localStorage today, swap fetch() calls for a backend tomorrow.
// All public functions are synchronous when using localStorage.
// To migrate to a backend API, replace the localStorage calls in each function
// with fetch() and make the exported functions async.

const STORAGE_KEY = 'colorMatch_scores'
const MAX_GAMES   = 10

/**
 * Read raw store from localStorage.
 * @returns {{ highScore: number, games: Array }}
 */
function readStore() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw)
  } catch (_) {
    // corrupted data — fall through to default
  }
  return { highScore: 0, games: [] }
}

/**
 * Write raw store to localStorage.
 * BACKEND SWAP: replace with await fetch('/api/scores', { method: 'PUT', body: JSON.stringify(store) })
 * @param {{ highScore: number, games: Array }} store
 */
function writeStore(store) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store))
  } catch (_) {
    // storage full or unavailable — silently ignore
  }
}

/**
 * Save a completed game result.
 * Returns the full updated store.
 *
 * BACKEND SWAP: replace body with:
 *   return await fetch('/api/scores', {
 *     method: 'POST',
 *     headers: { 'Content-Type': 'application/json' },
 *     body: JSON.stringify({ score, maxStreak }),
 *   }).then(r => r.json())
 *
 * @param {{ score: number, maxStreak: number }} result
 * @returns {{ highScore: number, games: Array, isNewHighScore: boolean }}
 */
export function saveScore({ score, maxStreak, correctCount = 0, totalCount = 0 }) {
  const store = readStore()
  const isNewHighScore = score > store.highScore

  if (isNewHighScore) {
    store.highScore = score
  }

  store.games.unshift({
    score,
    maxStreak,
    correctCount,
    totalCount,
    date: new Date().toISOString(),
  })

  // Keep only the last MAX_GAMES entries
  if (store.games.length > MAX_GAMES) {
    store.games = store.games.slice(0, MAX_GAMES)
  }

  writeStore(store)
  return { ...store, isNewHighScore }
}

/**
 * Retrieve score history.
 *
 * BACKEND SWAP: replace body with:
 *   return await fetch('/api/scores').then(r => r.json())
 *
 * @returns {{ highScore: number, games: Array<{ score: number, maxStreak: number, date: string }> }}
 */
export function getScores() {
  return readStore()
}

/**
 * Clear all stored scores.
 *
 * BACKEND SWAP: replace body with:
 *   return await fetch('/api/scores', { method: 'DELETE' })
 */
export function clearScores() {
  writeStore({ highScore: 0, games: [] })
}
