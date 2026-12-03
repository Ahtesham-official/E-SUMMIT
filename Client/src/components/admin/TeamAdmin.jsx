import React, { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowUp, ArrowDown, Trash2, Plus, Save, Eye, X, AlertTriangle, CheckCircle2, Loader2, Undo2, Camera, ImagePlus } from 'lucide-react'
import { loadTeam, saveTeam } from '../../services/teamStore'
import apiService from '../../services/api'
import PhotoCropper from './PhotoCropper'
import { fileToBody } from '../../services/imageTools'
import { TIERS } from '../../data/team'

const COLS = ['name', 'role', 'email', 'phone'] // text columns (keyboard nav + paste target)
const SHORT = { c: 'C-Suite', d: 'D-Suite', core: 'Core' }
const TIER_RANK = { c: 0, d: 1, core: 2 }
const STRIPE = { c: '#C0202A', d: '#0E2044', core: '#9CA3AF' }
const blank = (tier) => ({ id: crypto.randomUUID(), tier, name: '', role: '', email: '', phone: '', photo: '', body: '' })

const cell = 'border border-gray-200 p-0 align-middle'
const field =
  'w-full bg-transparent px-2.5 py-2.5 text-sm text-[#0E2044] outline-none focus:bg-blue-50 focus:ring-2 focus:ring-inset focus:ring-[#0E2044]/50'

const TeamAdmin = () => {
  const [members, setMembers] = useState([])
  const [layout, setLayout] = useState('cards')
  const [filter, setFilter] = useState('all')
  const [dirty, setDirty] = useState(false)
  const [status, setStatus] = useState(null) // { type: 'ok' | 'err', text }
  const [busy, setBusy] = useState(false)
  const [cropFor, setCropFor] = useState(null) // { id, file }

  const refs = useRef({})        // `${id}:${col}` -> input element
  const pendingFocus = useRef(null)
  const fileInput = useRef(null)
  const uploadTarget = useRef(null) // { id, kind: 'photo' | 'body' }

  const token = localStorage.getItem('esummit_admin_token')
  const demo = !token && import.meta.env.DEV
  const locked = !token && !import.meta.env.DEV

  const load = () => loadTeam().then((r) => { setMembers(r.members); setLayout(r.layout); setDirty(false) })
  useEffect(() => { load() }, [])

  // after "add row", put the cursor in the new row's Name cell
  useEffect(() => {
    if (pendingFocus.current) {
      refs.current[pendingFocus.current]?.focus()
      pendingFocus.current = null
    }
  })

  const touch = () => { setDirty(true); setStatus(null) }
  const edit = (id, patch) => { setMembers((ms) => ms.map((m) => (m.id === id ? { ...m, ...patch } : m))); touch() }

  // sheet order: C, D, then core (stable: keeps your order inside each group)
  const sorted = [...members].sort((a, b) => TIER_RANK[a.tier] - TIER_RANK[b.tier])
  const visible = filter === 'all' ? sorted : sorted.filter((m) => m.tier === filter)
  const counts = { all: members.length, c: 0, d: 0, core: 0 }
  members.forEach((m) => { counts[m.tier]++ })

  const addRow = (tier) => {
    const row = blank(tier)
    setMembers((ms) => [...ms, row])
    pendingFocus.current = `${row.id}:name`
    touch()
  }

  const removeRow = (id) => { setMembers((ms) => ms.filter((m) => m.id !== id)); touch() }

  const move = (id, dir) => {
    setMembers((ms) => {
      const i = ms.findIndex((m) => m.id === id)
      let j = i + dir
      while (j >= 0 && j < ms.length && ms[j].tier !== ms[i].tier) j += dir
      if (j < 0 || j >= ms.length) return ms
      const next = [...ms];
      [next[i], next[j]] = [next[j], next[i]]
      return next
    })
    touch()
  }

  // Excel-like keys: Enter / ↓ next row, ↑ previous row (same column)
  const onKeyDown = (e, rowIdx, col) => {
    const to = e.key === 'Enter' || e.key === 'ArrowDown' ? rowIdx + 1 : e.key === 'ArrowUp' ? rowIdx - 1 : null
    if (to === null || !visible[to]) return
    e.preventDefault()
    refs.current[`${visible[to].id}:${col}`]?.focus()
  }

  // Paste from Excel / Google Sheets: tab-separated cells fill the grid from here
  const onPaste = (e, rowIdx, col) => {
    const text = e.clipboardData.getData('text')
    if (!/[\t\n]/.test(text.replace(/\n+$/, ''))) return // single value: normal paste
    e.preventDefault()
    const grid = text.replace(/\r/g, '').replace(/\n+$/, '').split('\n').map((l) => l.split('\t'))
    const startCol = COLS.indexOf(col)
    const ids = visible.map((m) => m.id)
    const defaultTier = filter === 'all' ? visible[visible.length - 1]?.tier || 'core' : filter
    setMembers((ms) => {
      let next = [...ms]
      grid.forEach((cells, r) => {
        let id = ids[rowIdx + r]
        if (!id) { const row = blank(defaultTier); id = row.id; next.push(row) }
        const patch = {}
        cells.forEach((v, c) => { const k = COLS[startCol + c]; if (k) patch[k] = v.trim() })
        next = next.map((m) => (m.id === id ? { ...m, ...patch } : m))
      })
      return next
    })
    touch()
  }

  // photo / full-body upload (one hidden input shared by every row)
  const askUpload = (id, kind) => { uploadTarget.current = { id, kind }; fileInput.current.click() }
  const onFile = async (e) => {
    const f = e.target.files?.[0]
    e.target.value = ''
    const t = uploadTarget.current
    if (!f || !t) return
    if (t.kind === 'photo') { setCropFor({ id: t.id, file: f }); return }
    try {
      const { url, transparent } = await fileToBody(f)
      edit(t.id, { body: url })
      if (!transparent) setStatus({ type: 'err', text: 'That image has no transparent background. The lineup needs a cut-out PNG, otherwise it shows as a rectangle.' })
    } catch (err) { setStatus({ type: 'err', text: err.message }) }
  }

  const save = async () => {
    setBusy(true)
    try {
      const clean = members.filter((m) => m.name.trim())
      const dropped = members.length - clean.length
      if (dropped) setMembers(clean)
      const where = await saveTeam(clean, layout, token)
      setDirty(false)
      let note = dropped ? ` (${dropped} empty row${dropped > 1 ? 's' : ''} skipped)` : ''
      if (where === 'server') {
        const { data } = await apiService.getTeam() // read back what the server really stored
        const stored = new Map((data.members || []).map((m) => [m.id, m]))
        const lost = data.layout !== layout || clean.some((m) => {
          const s = stored.get(m.id)
          return !s || (m.photo && !s.photo) || (m.body && !s.body) || (m.email && !s.email) || (m.phone && !s.phone) || (m.role && !s.role)
        })
        setStatus(lost
          ? { type: 'err', text: 'Saved, but the server dropped some photos/details. Stop the server (Ctrl+C) and start it again so it runs the latest code, then save again.' }
          : { type: 'ok', text: `Saved. Live on the Team page.${note}` })
      } else {
        setStatus({ type: 'ok', text: `Saved locally (demo preview only).${note}` })
      }
    } catch (err) {
      if (err.status === 401) localStorage.removeItem('esummit_admin_token')
      setStatus({ type: 'err', text: err.status === 401 ? 'Session expired. Log in again at /admin.' : err.message })
    } finally { setBusy(false) }
  }

  if (locked) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0E2044] p-6 text-center text-white">
        <div>
          <p className="mb-4">Admin login required.</p>
          <Link to="/admin" className="redBg px-5 py-2 rounded-lg font-bold">Go to Admin Login</Link>
        </div>
      </div>
    )
  }

  const filters = [['all', 'All'], ...TIERS.map((t) => [t.id, t.label])]

  return (
    <div className="min-h-screen bg-gray-50 px-4 md:px-8 pb-24">
      {cropFor && (
        <PhotoCropper
          file={cropFor.file}
          onCancel={() => setCropFor(null)}
          onDone={(photo) => { edit(cropFor.id, { photo }); setCropFor(null) }}
        />
      )}
      <input ref={fileInput} type="file" accept="image/*" onChange={onFile} className="hidden" />

      <div className="max-w-[1280px] mx-auto">
        {/* sticky bar: Save is always in reach */}
        <div className="sticky top-0 z-30 -mx-4 md:-mx-8 px-4 md:px-8 py-3 mb-4 bg-gray-50/90 backdrop-blur border-b border-gray-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <Link to="/admin" className="text-sm text-gray-500 inline-flex items-center gap-1 hover:text-[#0E2044]"><ArrowLeft className="w-4 h-4" /> Admin</Link>
            <h1 className="text-xl font-black text-[#0E2044]">Team Sheet</h1>
            {dirty && <span className="text-xs font-semibold text-amber-600 bg-amber-50 border border-amber-200 rounded-full px-2.5 py-0.5">Unsaved changes</span>}
          </div>
          <div className="flex items-center gap-2">
            {dirty && (
              <button onClick={() => window.confirm('Discard all unsaved changes?') && load()} className="inline-flex items-center gap-1.5 px-3 py-2 text-sm text-gray-600 hover:text-[#0E2044]">
                <Undo2 className="w-4 h-4" /> Discard
              </button>
            )}
            <Link
              to="/team"
              onClick={(e) => { if (dirty && !window.confirm('You have unsaved changes. Leave without saving?')) e.preventDefault() }}
              className="inline-flex items-center gap-2 border border-[#0E2044] text-[#0E2044] px-4 py-2 rounded-lg text-sm font-semibold hover:bg-[#0E2044] hover:text-white transition-colors"
            >
              <Eye className="w-4 h-4" /> View page
            </Link>
            <button onClick={save} disabled={busy || !dirty} className="redBg text-white px-5 py-2 rounded-lg text-sm font-bold inline-flex items-center gap-2 disabled:opacity-40">
              {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Save changes
            </button>
          </div>
        </div>

        {demo && (
          <div className="mb-4 p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-sm flex gap-2">
            <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" /> Demo mode: not logged in as admin, so changes save to this browser only.
          </div>
        )}
        {status && (
          <div className={`mb-4 p-3 rounded-lg text-sm flex gap-2 border ${status.type === 'ok' ? 'bg-green-50 border-green-200 text-green-800' : 'bg-red-50 border-red-200 text-red-700'}`}>
            {status.type === 'ok' ? <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" /> : <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />} {status.text}
          </div>
        )}

        {/* layout switch */}
        <div className="bg-white rounded-xl border border-gray-200 px-4 py-3 mb-4 flex flex-wrap items-center gap-x-6 gap-y-2">
          <div className="flex items-center gap-3">
            <span className="text-sm font-bold text-[#0E2044]">Public page layout</span>
            <div className="inline-flex rounded-lg bg-gray-100 p-1">
              {[['cards', 'Cards'], ['lineup', 'Lineup']].map(([id, label]) => (
                <button key={id} type="button" onClick={() => { setLayout(id); touch() }}
                  className={`px-4 py-1.5 rounded-md text-sm font-bold transition-colors ${layout === id ? 'bg-[#0E2044] text-white shadow' : 'text-gray-600 hover:text-[#0E2044]'}`}>
                  {label}
                </button>
              ))}
            </div>
          </div>
          <div className="flex gap-4 text-sm">
            <Link to="/team?view=cards" className="text-[#C0202A] font-semibold hover:underline">Preview Cards →</Link>
            <Link to="/team?view=lineup" className="text-[#C0202A] font-semibold hover:underline">Preview Lineup →</Link>
          </div>
          <p className="text-xs text-gray-500 ml-auto">Click any cell to edit. Enter / ↑ / ↓ move between rows. Paste rows straight from Excel or Google Sheets.</p>
        </div>

        {/* filters + add */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div className="flex flex-wrap gap-1.5">
            {filters.map(([id, label]) => (
              <button key={id} onClick={() => setFilter(id)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-colors ${filter === id ? 'bg-[#0E2044] text-white border-[#0E2044]' : 'bg-white text-gray-600 border-gray-200 hover:border-[#0E2044]'}`}>
                {label} <span className="opacity-60">{counts[id]}</span>
              </button>
            ))}
          </div>
          <div className="flex gap-1.5">
            {TIERS.map((t) => (
              <button key={t.id} onClick={() => addRow(t.id)} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold bg-white border border-gray-300 text-[#0E2044] hover:bg-[#0E2044] hover:text-white transition-colors">
                <Plus className="w-3.5 h-3.5" /> {t.id === 'core' ? 'Core' : t.id === 'c' ? 'C-Suite' : 'D-Suite'}
              </button>
            ))}
          </div>
        </div>

        {/* the sheet */}
        <div className="bg-white rounded-xl border border-gray-300 overflow-x-auto shadow-sm">
          <table className="w-full border-collapse text-left" style={{ minWidth: 1120 }}>
            <thead>
              <tr className="bg-[#0E2044] text-white text-[11px] uppercase tracking-wider">
                <th className="px-2 py-2.5 w-[76px] font-bold">#</th>
                <th className="px-2.5 py-2.5 w-[150px] font-bold">Group</th>
                <th className="px-2.5 py-2.5 font-bold">Name</th>
                <th className="px-2.5 py-2.5 w-[170px] font-bold">Role</th>
                <th className="px-2.5 py-2.5 w-[220px] font-bold">Email</th>
                <th className="px-2.5 py-2.5 w-[150px] font-bold">Phone</th>
                <th className="px-2 py-2.5 w-[74px] font-bold text-center">Photo</th>
                <th className="px-2 py-2.5 w-[84px] font-bold text-center">Full body</th>
                <th className="w-[44px]" />
              </tr>
            </thead>
            <tbody>
              {visible.length === 0 && (
                <tr><td colSpan={9} className="p-8 text-center text-sm text-gray-400">No rows yet. Use the + buttons above, or paste from a spreadsheet.</td></tr>
              )}
              {visible.map((m, i) => {
                const tier = TIERS.find((t) => t.id === m.tier)
                return (
                  <tr key={m.id} className="group hover:bg-gray-50/70">
                    <td className={`${cell} text-xs text-gray-400`} style={{ borderLeft: `4px solid ${STRIPE[m.tier]}` }}>
                      <div className="flex items-center justify-between px-1.5">
                        <span className="tabular-nums w-5 text-center">{i + 1}</span>
                        <span className="flex flex-col opacity-30 group-hover:opacity-100 transition-opacity">
                          <button onClick={() => move(m.id, -1)} aria-label="Move up" className="hover:text-[#0E2044]"><ArrowUp className="w-3.5 h-3.5" /></button>
                          <button onClick={() => move(m.id, 1)} aria-label="Move down" className="hover:text-[#0E2044]"><ArrowDown className="w-3.5 h-3.5" /></button>
                        </span>
                      </div>
                    </td>
                    <td className={cell}>
                      <select value={m.tier} onChange={(e) => edit(m.id, { tier: e.target.value, ...(e.target.value === 'core' ? { body: '' } : {}) })} className={`${field} cursor-pointer font-semibold`}>
                        {TIERS.map((t) => <option key={t.id} value={t.id}>{SHORT[t.id]}</option>)}
                      </select>
                    </td>
                    {COLS.map((col) => (
                      <td key={col} className={cell}>
                        <input
                          ref={(el) => { refs.current[`${m.id}:${col}`] = el }}
                          value={m[col]}
                          onChange={(e) => edit(m.id, { [col]: e.target.value })}
                          onKeyDown={(e) => onKeyDown(e, i, col)}
                          onPaste={(e) => onPaste(e, i, col)}
                          placeholder={col === 'name' ? 'Full name' : ''}
                          className={`${field} ${col === 'name' ? 'font-semibold' : ''}`}
                        />
                      </td>
                    ))}
                    {/* photo */}
                    <td className={`${cell} text-center`}>
                      <div className="relative inline-flex group/p">
                        <button type="button" onClick={() => askUpload(m.id, 'photo')} title="Upload / change photo (crop)" className="block">
                          {m.photo
                            ? <img src={m.photo} alt="" className="w-10 h-10 rounded-full object-cover ring-1 ring-gray-200" />
                            : <span className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-400"><Camera className="w-4 h-4" /></span>}
                        </button>
                        {m.photo && (
                          <button type="button" onClick={() => edit(m.id, { photo: '' })} title="Remove photo" className="absolute -top-1 -right-1 hidden group-hover/p:flex w-4 h-4 rounded-full bg-red-500 text-white items-center justify-center"><X className="w-3 h-3" /></button>
                        )}
                      </div>
                    </td>
                    {/* full body */}
                    <td className={`${cell} text-center`}>
                      {tier.hasBody ? (
                        <div className="relative inline-flex group/b">
                          <button type="button" onClick={() => askUpload(m.id, 'body')} title="Upload / change full-body cut-out" className="block">
                            {m.body
                              ? <span className="block w-8 h-11 rounded-sm overflow-hidden ring-1 ring-gray-200" style={{ background: 'repeating-conic-gradient(#e5e7eb 0% 25%, #fff 0% 50%) 50% / 8px 8px' }}><img src={m.body} alt="" className="w-full h-full object-contain" /></span>
                              : <span className="w-8 h-11 rounded-sm bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-400"><ImagePlus className="w-4 h-4" /></span>}
                          </button>
                          {m.body && (
                            <button type="button" onClick={() => edit(m.id, { body: '' })} title="Remove image" className="absolute -top-1 -right-1 hidden group-hover/b:flex w-4 h-4 rounded-full bg-red-500 text-white items-center justify-center"><X className="w-3 h-3" /></button>
                          )}
                        </div>
                      ) : <span className="text-gray-300 text-xs">n/a</span>}
                    </td>
                    <td className={`${cell} text-center`}>
                      <button onClick={() => removeRow(m.id)} aria-label="Delete row" className="p-2 text-gray-300 hover:text-red-600 transition-colors"><Trash2 className="w-4 h-4" /></button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {TIERS.map((t) => (
            <button key={t.id} onClick={() => addRow(t.id)} className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0E2044] hover:text-[#C0202A]">
              <Plus className="w-4 h-4" /> Add {t.label} row
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

export default TeamAdmin
