import axios from 'axios'
import { apiBase, clearSession, refreshSession, sessionAuthorization } from './auth.js'

const instance = axios.create({ baseURL: apiBase, timeout: 120000 })

instance.interceptors.request.use(config => {
  const authorization = sessionAuthorization()
  if (authorization) config.headers.set('Authorization', authorization)
  else config.headers.delete('Authorization')
  return config
})

instance.interceptors.response.use(undefined, async error => {
  if (error.response?.status !== 401 || !error.config) throw error

  const authorization = sessionAuthorization()
  if (!error.config.retriedAfterRefresh && authorization &&
    (error.config.headers.get('Authorization') !== authorization || await refreshSession())) {
    return instance.request({ ...error.config, retriedAfterRefresh: true })
  }

  clearSession()
  window.location.replace('/login')
  throw error
})

export default instance
