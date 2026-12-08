import apiService, { resolveApiUrl } from './api'
import { SEED_TEAM } from '../data/team'

const LS_KEY = 'esummit_team_draft'
const LS_LAYOUT = 'esummit_team_layout'
const PUBLIC_CACHE_KEY = 'esummit_team_public_cache_v1'

let publicMemoryCache = null
let inflightPublicLoad = null

const readLocal = () => {
  try { const r = localStorage.getItem(LS_KEY); return r ? JSON.parse(r) : null } catch { return null }
}
const readLayout = () => (localStorage.getItem(LS_LAYOUT) === 'lineup' ? 'lineup' : 'cards')
const asLayout = (v) => (v === 'lineup' ? 'lineup' : 'cards')

const resolveMembers = (members = []) =>
  members.map((m) => ({
    ...m,
    photo: resolveApiUrl(m.photo),
    body: resolveApiUrl(m.body),
  }))

const hasInlineImages = (members = []) =>
  members.some((m) => m.photo?.startsWith('data:') || m.body?.startsWith('data:'))

/** Synchronously returns cached lightweight team metadata for instant first paint. */
export function readCachedPublicTeam() {
  if (publicMemoryCache) return publicMemoryCache
  try {
    const raw = localStorage.getItem(PUBLIC_CACHE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (parsed && Array.isArray(parsed.members) && parsed.members.length) {
      publicMemoryCache = {
        members: resolveMembers(parsed.members),
        layout: asLayout(parsed.layout),
        source: 'cache',
      }
      return publicMemoryCache
    }
  } catch { /* ignore storage errors */ }
  return null
}

function writePublicCache(data) {
  publicMemoryCache = data
  // Only persist lightweight URL payloads to localStorage (skip multi-MB base64 fallback).
  if (!data?.members?.length || hasInlineImages(data.members)) return
  try {
    localStorage.setItem(PUBLIC_CACHE_KEY, JSON.stringify({ members: data.members, layout: data.layout }))
  } catch { /* ignore quota errors */ }
}

// Server first -> local draft (dev preview) -> demo seed (dev only)
// Pass { urls: true } from public views to fetch lightweight metadata + cached media URLs.
export async function loadTeam({ urls = false } = {}) {
  if (urls && inflightPublicLoad) return inflightPublicLoad

  const run = async () => {
    let server = null
    try { server = (await apiService.getTeam({ urls })).data } catch { /* server offline, fall through */ }
    if (server && Array.isArray(server.members) && server.members.length) {
      const result = {
        members: urls ? resolveMembers(server.members) : server.members,
        layout: asLayout(server.layout),
        source: 'server',
      }
      if (urls) writePublicCache(result)
      return result
    }
    const local = readLocal()
    if (local?.length) return { members: local, layout: readLayout(), source: 'local' }
    if (import.meta.env.DEV) return { members: SEED_TEAM, layout: readLayout(), source: 'demo' }
    return { members: [], layout: asLayout(server?.layout), source: 'server' }
  }

  if (!urls) return run()
  inflightPublicLoad = run().finally(() => { inflightPublicLoad = null })
  return inflightPublicLoad
}

/** Prefetch lightweight team metadata (e.g. on nav hover) before /team mounts. */
export function prefetchTeam() {
  if (publicMemoryCache || inflightPublicLoad) return
  loadTeam({ urls: true }).catch(() => {})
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
  publicMemoryCache = null
  try { localStorage.removeItem(PUBLIC_CACHE_KEY) } catch { /* ignore */ }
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
