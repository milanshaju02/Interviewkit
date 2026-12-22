import { supabase } from './supabase'
import { API_URL } from '../config'

async function authHeader() {
  const { data } = await supabase.auth.getSession()
  const token = data.session?.access_token
  return token ? { Authorization: `Bearer ${token}` } : {}
}

export async function api(path, { method = 'GET', json, form } = {}) {
  const headers = await authHeader()
  let body
  if (json) {
    headers['Content-Type'] = 'application/json'
    body = JSON.stringify(json)
  } else if (form) {
    body = form
  }
  let res
  try {
    res = await fetch(`${API_URL}${path}`, { method, headers, body })
  } catch {
    throw new Error('Cannot reach the server. Is the backend running?')
  }
  if (!res.ok) {
    let msg = `Request failed (${res.status})`
    try {
      const d = await res.json()
      if (typeof d.detail === 'string') msg = d.detail
    } catch {}
    throw new Error(msg)
  }
  return res.json()
}
