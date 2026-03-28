import { useState } from 'react'
import { COLORS } from '../utils/config.js'
import { getScores } from '../utils/scoreStorage.js'
import { useAuth } from '../contexts/AuthContext.jsx'

const FEATURES = [
  ['45-second rounds',     'Think fast.'],
  ['Up to ×10 multiplier', 'Chain correct answers.'],
  ['Speed bonuses',        'React faster for extra points.'],
]

function extractError(err) {
  const d = err?.data || {}
  return (
    d.non_field_errors?.[0] ||
    d.email?.[0]            ||
    d.password?.[0]         ||
    d.name?.[0]             ||
    d.detail                ||
    'Something went wrong.'
  )
}

export default function HomePage({ onPlay }) {
  const { user, loading, login, register, logout } = useAuth()
  const { highScore } = getScores()

  const [mode,       setMode]       = useState('login') // 'login' | 'register'
  const [email,      setEmail]      = useState('')
  const [password,   setPassword]   = useState('')
  const [name,       setName]       = useState('')
  const [error,      setError]      = useState('')
  const [submitting, setSubmitting] = useState(false)

  function switchMode(m) {
    setMode(m)
    setError('')
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      if (mode === 'login') await login(email, password)
      else                  await register(email, password, name)
    } catch (err) {
      setError(extractError(err))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-6 md:p-10">
      <div className="w-full max-w-4xl flex flex-col md:flex-row gap-10 md:gap-16 items-center md:items-start">

        {/* ── Left: branding ── */}
        <div className="flex-1 flex flex-col gap-8 min-w-0">

          {/* Color dots */}
          <div className="flex gap-2.5">
            {COLORS.map(c => (
              <div key={c.name} className="w-5 h-5 rounded-full" style={{ background: c.hex }} />
            ))}
          </div>

          {/* Title */}
          <div>
            <h1 className="text-6xl md:text-7xl font-black tracking-tight text-gray-900 dark:text-white leading-[0.9]">
              COLOR<br />MATCH
            </h1>
            <p className="mt-5 text-base text-gray-500 dark:text-gray-400 leading-relaxed max-w-sm">
              Does the{' '}
              <span className="font-semibold text-gray-700 dark:text-gray-200">meaning</span>{' '}
              of the top word match the{' '}
              <span className="font-semibold text-gray-700 dark:text-gray-200">text color</span>{' '}
              of the bottom word?
            </p>
          </div>

          {/* Feature list */}
          <div className="flex flex-col gap-3">
            {FEATURES.map(([title, sub]) => (
              <div key={title} className="flex items-start gap-3">
                <span className="mt-[6px] w-1.5 h-1.5 rounded-full bg-gray-300 dark:bg-gray-600 flex-shrink-0" />
                <p className="text-sm text-gray-700 dark:text-gray-300">
                  <span className="font-semibold">{title}</span>
                  <span className="text-gray-400 dark:text-gray-500"> — {sub}</span>
                </p>
              </div>
            ))}
          </div>

          {/* Play area (shown when logged in) */}
          {user && (
            <div className="flex flex-col gap-3 pt-2">
              {highScore > 0 && (
                <p className="text-sm text-gray-400 dark:text-gray-500">
                  Your best:&nbsp;
                  <span className="font-bold text-gray-800 dark:text-gray-100">{highScore}</span>
                </p>
              )}
              <button
                onClick={onPlay}
                className="w-full max-w-[220px] py-4 bg-gray-900 dark:bg-white
                           text-white dark:text-gray-900 font-bold text-lg rounded-2xl
                           hover:bg-gray-700 dark:hover:bg-gray-100
                           active:scale-[0.98] transition-all duration-150"
              >
                PLAY
              </button>
              <p className="text-xs text-gray-400 dark:text-gray-600">
                A = NO&nbsp;&nbsp;·&nbsp;&nbsp;D = YES&nbsp;&nbsp;·&nbsp;&nbsp;Space = pause
              </p>
            </div>
          )}
        </div>

        {/* ── Right: auth panel ── */}
        <div className="w-full md:w-[340px] flex-shrink-0">
          <div className="bg-white dark:bg-gray-800 rounded-3xl border border-gray-100 dark:border-gray-700 shadow-sm overflow-hidden">

            {/* Loading */}
            {loading && (
              <div className="flex items-center justify-center py-16">
                <div className="w-6 h-6 border-2 border-gray-200 dark:border-gray-600 border-t-gray-800 dark:border-t-white rounded-full animate-spin" />
              </div>
            )}

            {/* Logged-in profile card */}
            {!loading && user && (
              <div className="p-6 flex flex-col gap-5">
                <div>
                  <p className="text-[11px] font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-1">
                    Signed in as
                  </p>
                  <p className="font-semibold text-gray-900 dark:text-white truncate">{user.email}</p>
                  {user.name && (
                    <p className="text-sm text-gray-400 dark:text-gray-500 mt-0.5">{user.name}</p>
                  )}
                </div>

                {highScore > 0 && (
                  <div className="bg-gray-50 dark:bg-gray-700/50 rounded-2xl p-5 text-center">
                    <p className="text-[11px] font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-1">
                      Best Score
                    </p>
                    <p className="text-5xl font-black text-gray-900 dark:text-white tabular-nums">{highScore}</p>
                  </div>
                )}

                <button
                  onClick={onPlay}
                  className="w-full py-3.5 bg-gray-900 dark:bg-white
                             text-white dark:text-gray-900 font-bold rounded-2xl
                             hover:bg-gray-700 dark:hover:bg-gray-100
                             active:scale-[0.98] transition-all duration-150"
                >
                  PLAY NOW
                </button>

                <button
                  onClick={logout}
                  className="w-full py-2.5 rounded-xl border border-gray-200 dark:border-gray-600
                             text-sm font-medium text-gray-500 dark:text-gray-400
                             hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  Sign out
                </button>
              </div>
            )}

            {/* Auth form */}
            {!loading && !user && (
              <div className="flex flex-col">
                {/* Mode toggle tabs */}
                <div className="flex border-b border-gray-100 dark:border-gray-700">
                  {['login', 'register'].map(m => (
                    <button
                      key={m}
                      onClick={() => switchMode(m)}
                      className={`flex-1 py-4 text-sm font-semibold transition-colors ${
                        mode === m
                          ? 'text-gray-900 dark:text-white border-b-2 border-gray-900 dark:border-white'
                          : 'text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300'
                      }`}
                    >
                      {m === 'login' ? 'Sign In' : 'Register'}
                    </button>
                  ))}
                </div>

                <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-4">
                  {mode === 'register' && (
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                        Name
                      </label>
                      <input
                        type="text"
                        value={name}
                        onChange={e => setName(e.target.value)}
                        placeholder="Your name"
                        autoComplete="name"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600
                                   bg-gray-50 dark:bg-gray-700/60
                                   text-sm text-gray-900 dark:text-white
                                   placeholder-gray-300 dark:placeholder-gray-600
                                   focus:outline-none focus:ring-2 focus:ring-gray-800 dark:focus:ring-gray-300
                                   transition-all"
                      />
                    </div>
                  )}

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                      Email
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      required
                      autoComplete="email"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600
                                 bg-gray-50 dark:bg-gray-700/60
                                 text-sm text-gray-900 dark:text-white
                                 placeholder-gray-300 dark:placeholder-gray-600
                                 focus:outline-none focus:ring-2 focus:ring-gray-800 dark:focus:ring-gray-300
                                 transition-all"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                      Password
                    </label>
                    <input
                      type="password"
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      placeholder="••••••••"
                      required
                      minLength={6}
                      autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600
                                 bg-gray-50 dark:bg-gray-700/60
                                 text-sm text-gray-900 dark:text-white
                                 placeholder-gray-300 dark:placeholder-gray-600
                                 focus:outline-none focus:ring-2 focus:ring-gray-800 dark:focus:ring-gray-300
                                 transition-all"
                    />
                  </div>

                  {error && (
                    <p className="text-xs text-red-500 dark:text-red-400 -mt-1">{error}</p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3 bg-gray-900 dark:bg-white
                               text-white dark:text-gray-900
                               font-bold rounded-xl mt-1
                               hover:bg-gray-700 dark:hover:bg-gray-100
                               active:scale-[0.98] disabled:opacity-50
                               transition-all duration-150"
                  >
                    {submitting
                      ? '…'
                      : mode === 'login' ? 'Sign In' : 'Create Account'}
                  </button>
                </form>

                {/* Guest option */}
                <div className="px-6 pb-5 text-center">
                  <button
                    onClick={onPlay}
                    className="text-xs text-gray-400 dark:text-gray-500
                               hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                  >
                    Continue as guest →
                  </button>
                </div>
              </div>
            )}

          </div>
        </div>

      </div>
    </div>
  )
}
