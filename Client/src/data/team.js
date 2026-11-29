// Demo data used ONLY in local dev when no server/localStorage data exists.
// Replace by adding real members from /admin/team.
export const TIERS = [
  { id: 'c', label: 'C-Suite', hasPhoto: true, hasContact: true, hasBody: true },
  { id: 'd', label: 'D-Suite & Deputies', hasPhoto: true, hasContact: true, hasBody: true },
  { id: 'core', label: 'Core Members', hasPhoto: true, hasContact: true },
]

export const SEED_TEAM = [
  { id: 's1', tier: 'c', name: 'Aarav Mehta', role: 'CEO', email: 'ceo@example.com', phone: '+91 90000 00001', photo: '' },
  { id: 's2', tier: 'c', name: 'Diya Nair', role: 'CTO', email: 'cto@example.com', phone: '+91 90000 00002', photo: '' },
  { id: 's3', tier: 'c', name: 'Kabir Shah', role: 'CMO', email: 'cmo@example.com', phone: '+91 90000 00003', photo: '' },
  { id: 's4', tier: 'd', name: 'Isha Rao', role: 'Deputy CTO', email: 'dcto@example.com', phone: '+91 90000 00004', photo: '' },
  { id: 's5', tier: 'd', name: 'Rohan Iyer', role: 'Deputy CMO', email: 'dcmo@example.com', phone: '+91 90000 00005', photo: '' },
  ...['Neha Joshi', 'Yash Patil', 'Sara Khan', 'Vivek Nair', 'Tanya Desai', 'Arjun Kulkarni', 'Meera Pillai', 'Zoya Sheikh']
    .map((name, i) => ({ id: `s${10 + i}`, tier: 'core', name, role: '', email: '', phone: '', photo: '' })),
]
