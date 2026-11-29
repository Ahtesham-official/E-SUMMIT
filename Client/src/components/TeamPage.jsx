import React, { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { loadTeam, onTeamChanged } from '../services/teamStore'
import TeamCards from './team/TeamCards'
import TeamLineup from './team/TeamLineup'

// Public /team page. Which design shows is chosen in /admin/team ("layout").
// For previewing: /team?view=cards  or  /team?view=lineup
const TeamPage = () => {
  const [data, setData] = useState(null)
  const [params] = useSearchParams()

  useEffect(() => {
    const refresh = () => loadTeam().then(setData)
    refresh()
    return onTeamChanged(refresh)
  }, [])

  const override = params.get('view')
  const view = override === 'lineup' || override === 'cards' ? override : data?.layout

  return (
    <div className="relative z-10 max-w-6xl mx-auto px-6 pt-32 pb-20">
      {data === null ? (
        <div className="flex justify-center py-24"><Loader2 className="w-8 h-8 animate-spin navy" /></div>
      ) : data.members.length === 0 ? (
        <p className="text-center text-[#5E606B] py-24">Team details are coming soon.</p>
      ) : view === 'lineup' ? (
        <TeamLineup members={data.members} />
      ) : (
        <TeamCards members={data.members} />
      )}
    </div>
  )
}

export default TeamPage
