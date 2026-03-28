// Pure game logic functions — no side effects, no React

import { COLORS, BASE_SCORE, MULTIPLIER_THRESHOLDS } from './config.js'

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)]
}

function pickExcluding(arr, exclude) {
  const filtered = arr.filter(c => c !== exclude)
  return filtered.length ? pick(filtered) : pick(arr)
}

/**
 * Decide the next round's answer (true=YES / false=NO) from recent history.
 *
 * Rules:
 *  - Base rate is 50/50 — removes the luck of the draw.
 *  - After 2 consecutive same answers → 80% chance to flip.
 *  - After 3 consecutive same answers → always flip.
 *
 * This guarantees the game measures attention + reaction speed,
 * not how many matching pairs happened to appear in a session.
 */
function pickAnswer(recentAnswers) {
  const len = recentAnswers.length
  if (len === 0) return Math.random() < 0.5

  // Count tail run of the same answer
  let run = 1
  const last = recentAnswers[len - 1]
  for (let i = len - 2; i >= 0; i--) {
    if (recentAnswers[i] === last) run++
    else break
  }

  if (run >= 3) return !last                                   // always flip
  if (run >= 2) return Math.random() < 0.80 ? !last : last    // 80% flip nudge
  return Math.random() < 0.5                                  // 50/50
}

/**
 * Speed multiplier based on reaction time in milliseconds.
 *   < 500 ms  → ×2.0  (lightning)
 *   < 800 ms  → ×1.5  (fast)
 *   < 1200 ms → ×1.2  (quick)
 *   ≥ 1200 ms → ×1.0  (base)
 */
function speedMultiplier(ms) {
  if (ms < 500)  return 2.0
  if (ms < 800)  return 1.5
  if (ms < 1200) return 1.2
  return 1.0
}

/**
 * Speed tier label for UI feedback.
 * @param {number} ms
 * @returns {'lightning'|'fast'|'quick'|null}
 */
export function speedTier(ms) {
  if (ms < 500)  return 'lightning'
  if (ms < 800)  return 'fast'
  if (ms < 1200) return 'quick'
  return null
}

/**
 * Generate a new round.
 *
 * Answer distribution (recentAnswers):
 *   Balanced 50/50 YES/NO with an anti-run rule — the game reliably tests
 *   attention and reaction speed rather than luck of which cards appear.
 *
 * Difficulty scaling (0–3, tied to streak multiplier):
 *   0 — random ink/word distractors
 *   1 — 40% visual-colour trap
 *   2 — 65% visual-colour trap  +  40% word trap
 *   3 — 80% visual-colour trap  +  55% word trap  +  top card always incongruent
 *
 *   Visual-colour trap: top-card INK = bottom-card TEXT colour.
 *     The player sees the same colour on both cards and is pulled toward YES,
 *     but correctness depends only on the top word's MEANING.
 *
 *   Word trap: bottom-card WORD = top-card WORD.
 *     Seeing the same word twice creates a false "they match" signal.
 *
 *   Forced incongruent: at difficulty 3, top-card ink ≠ top-card word
 *     on non-trap rounds, removing easy congruent trials.
 *
 * @param {0|1|2|3} difficulty
 * @param {boolean[]} recentAnswers  last 3–4 answer outcomes
 */
export function generateRound(difficulty = 0, recentAnswers = []) {
  // 1. Decide answer first → removes luck from distribution
  const targetAnswer = pickAnswer(recentAnswers)

  // 2. Top card word (MEANING is what matters)
  const topColorObj = pick(COLORS)
  const topWord     = topColorObj.name

  // 3. Bottom card text colour (the comparison target)
  //    Built to match targetAnswer exactly
  const botTextColorObj = targetAnswer
    ? topColorObj                        // YES: word === text-colour name
    : pickExcluding(COLORS, topColorObj) // NO:  word ≠  text-colour name

  const answer = topWord === botTextColorObj.name  // always equals targetAnswer

  // 4. Top card ink (distraction)
  const TRAP_PROB = [0, 0.40, 0.65, 0.80]
  const isVisualTrap = Math.random() < (TRAP_PROB[difficulty] ?? 0)

  let topTextColorObj
  if (isVisualTrap) {
    topTextColorObj = botTextColorObj              // same colour on both cards
  } else if (difficulty >= 3) {
    topTextColorObj = pickExcluding(COLORS, topColorObj) // force incongruent
  } else {
    topTextColorObj = pick(COLORS)
  }

  // 5. Bottom card word (distraction)
  const WORD_TRAP_PROB = [0, 0, 0.40, 0.55]
  const isWordTrap = Math.random() < (WORD_TRAP_PROB[difficulty] ?? 0)
  const botWordObj = isWordTrap ? topColorObj : pick(COLORS)

  return {
    topWord,
    topColor:         topTextColorObj.hex,
    botWord:          botWordObj.name,
    botTextColor:     botTextColorObj.hex,
    botTextColorName: botTextColorObj.name,
    answer,
  }
}

/**
 * Return the streak multiplier (0–3).
 * streak 0–3  → 0 | streak 4–7  → 1 | streak 8–11 → 2 | streak 12+ → 3
 */
export function getMultiplier(streak) {
  let mult = 0
  for (const threshold of MULTIPLIER_THRESHOLDS) {
    if (streak >= threshold.min) mult = threshold.mult
  }
  return mult
}

/**
 * Calculate points for a correct answer.
 * points = BASE_SCORE × (1 + multiplier) × speedMultiplier(reactionMs)
 *
 * @param {number} streak      — streak BEFORE incrementing
 * @param {number} reactionMs  — time taken to answer (ms)
 */
export function calcPoints(streak, reactionMs = 9999) {
  const mult = getMultiplier(streak)
  const base = BASE_SCORE * (1 + mult)
  return Math.round(base * speedMultiplier(reactionMs))
}
