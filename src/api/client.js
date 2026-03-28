const BASE = '/api'

function getToken() {
  return localStorage.getItem('cm_access')
}

async function req(method, path, body, auth = true) {
  const headers = { 'Content-Type': 'application/json' }
  if (auth) {
    const token = getToken()
    if (token) headers['Authorization'] = `Bearer ${token}`
  }
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  })
  if (!res.ok) {
    const data = await res.json().catch(() => ({}))
    const err = new Error('API error')
    err.status = res.status
    err.data   = data
    throw err
  }
  if (res.status === 204) return null
  return res.json()
}

export const api = {
  register:  (email, password, name = '') =>
    req('POST', '/auth/register/', { email, password, name }, false),
  login:     (email, password) =>
    req('POST', '/auth/login/',    { email, password }, false),
  me:        () => req('GET',  '/auth/me/'),
  getScores: () => req('GET',  '/scores/'),
  saveScore: (score, max_streak) =>
    req('POST', '/scores/', { score, max_streak }),
}
