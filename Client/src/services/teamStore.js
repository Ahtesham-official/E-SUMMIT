import apiService from './api'
import { SEED_TEAM } from '../data/team'

const LS_KEY = 'esummit_team_draft'
const LS_LAYOUT = 'esummit_team_layout'
const readLocal = () => {
  try { const r = localStorage.getItem(LS_KEY); return r ? JSON.parse(r) : null } catch { return null }
}
const readLayout = () => (localStorage.getItem(LS_LAYOUT) === 'lineup' ? 'lineup' : 'cards')
const asLayout = (v) => (v === 'lineup' ? 'lineup' : 'cards')

// Server first -> local draft (dev preview) -> demo seed (dev only)
// Returns { members, layout: 'cards' | 'lineup', source }
export async function loadTeam() {
  let server = null
  try { server = (await apiService.getTeam()).data } catch { /* server offline, fall through */ }
  if (server && Array.isArray(server.members) && server.members.length) {
    return { members: server.members, layout: asLayout(server.layout), source: 'server' }
  }
  const local = readLocal()
  if (local?.length) return { members: local, layout: readLayout(), source: 'local' }
  if (import.meta.env.DEV) return { members: SEED_TEAM, layout: readLayout(), source: 'demo' }
  return { members: [], layout: asLayout(server?.layout), source: 'server' }
}

// With an admin token -> server. Without one (dev preview only) -> localStorage.
export async function saveTeam(members, layout, token) {
  let where = 'local'
  if (token) {
    await apiService.saveTeam(token, members, layout)
    where = 'server'
  } else {
    localStorage.setItem(LS_KEY, JSON.stringify(members))
    localStorage.setItem(LS_LAYOUT, asLayout(layout))
  }
  notifyTeamChanged()
  return where
}

// Live updates: any open Team page (same browser) reloads when admin saves.
const channel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('esummit-team') : null
const listeners = new Set()
channel?.addEventListener('message', () => listeners.forEach((fn) => fn()))

function notifyTeamChanged() {
  channel?.postMessage('changed')
  listeners.forEach((fn) => fn()) // same tab
}

export function onTeamChanged(fn) {
  listeners.add(fn)
  const onVisible = () => document.visibilityState === 'visible' && fn()
  document.addEventListener('visibilitychange', onVisible)
  return () => { listeners.delete(fn); document.removeEventListener('visibilitychange', onVisible) }
}
