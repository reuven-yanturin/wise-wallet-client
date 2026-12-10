import axios from 'axios'
import { reactive } from 'vue'

const apiUrl = import.meta.env.VITE_APP_API_URL
if (!apiUrl) throw new Error('VITE_APP_API_URL is required')
const configuredApi = new URL(apiUrl)
if (!['http:', 'https:'].includes(configuredApi.protocol) ||
  configuredApi.username || configuredApi.password || configuredApi.search || configuredApi.hash) {
  throw new Error('VITE_APP_API_URL must be an absolute HTTP(S) API URL')
}
export const apiBase = configuredApi.href.replace(/\/+$/, '')

const authApi = axios.create({ baseURL: apiBase + '/auth', timeout: 15000 })
const sessionKey = 'wisewallet.session'
export const familyInvitationKey = 'wisewallet.familyInvitation'
const googleStateKey = 'wisewallet.googleState'
export const authState = reactive({ user: null })

let refreshing
let restoring
let signingOut

function readSession() {
  return JSON.parse(sessionStorage.getItem(sessionKey))
}

function saveSession({ sessionToken, refreshToken }) {
  sessionStorage.setItem(sessionKey, JSON.stringify({ sessionToken, refreshToken }))
}

export function sessionAuthorization() {
  const token = readSession()?.sessionToken
  return token ? 'Bearer ' + token : undefined
}

export function clearSession() {
  sessionStorage.removeItem(sessionKey)
  authState.user = null
}

export async function startGoogleLogin() {
  const state = Array.from(crypto.getRandomValues(new Uint8Array(32)), byte =>
    byte.toString(16).padStart(2, '0')
  ).join('')
  const { data } = await authApi.post('google', { state })
  sessionStorage.setItem(googleStateKey, state)
  window.location.assign(data.url)
}

export async function finishGoogleLogin(state, code) {
  const expectedState = sessionStorage.getItem(googleStateKey)
  sessionStorage.removeItem(googleStateKey)
  if (state !== expectedState || !state || typeof code !== 'string' || !code) return 'google'

  try {
    const { data } = await authApi.post('google/exchange', { code })
    saveSession(data)
  } catch (error) {
    const status = error.response?.status
    return status === 409 ? 'account' : status === 401 ? 'google' : 'unavailable'
  }
}

export function refreshSession() {
  if (!refreshing) {
    refreshing = renewSession().finally(() => { refreshing = undefined })
  }
  return refreshing
}

async function renewSession() {
  const token = readSession()?.refreshToken
  if (!token || signingOut) return false

  try {
    const { data } = await authApi.post('refresh', null, {
      headers: { Authorization: 'Bearer ' + token }
    })
    saveSession(data)
    return true
  } catch (error) {
    if (error.response?.status !== 401) throw error
    clearSession()
    return false
  }
}

export function restoreSession() {
  if (!restoring) {
    restoring = loadCurrentUser().finally(() => { restoring = undefined })
  }
  return restoring
}

async function loadCurrentUser() {
  if (!sessionAuthorization()) return null
  try {
    const { data } = await currentUserRequest()
    authState.user = data
    return data
  } catch (error) {
    if (error.response?.status !== 401) throw error
    clearSession()
    return null
  }
}

async function currentUserRequest() {
  const fetchUser = () => authApi.get('me', {
    headers: { Authorization: sessionAuthorization() }
  })
  try {
    return await fetchUser()
  } catch (error) {
    if (error.response?.status !== 401 || !await refreshSession()) throw error
    return fetchUser()
  }
}

export function logout() {
  if (!signingOut) {
    signingOut = endSession().finally(() => { signingOut = undefined })
  }
  return signingOut
}

async function endSession() {
  await refreshing?.catch(() => {})
  const token = readSession()?.refreshToken
  if (token) {
    await authApi.post('logout', null, { headers: { Authorization: 'Bearer ' + token } })
  }
  clearSession()
}
