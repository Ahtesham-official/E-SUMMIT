import React, { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { loadTeam, onTeamChanged, readCachedPublicTeam } from '../services/teamStore'
import { TeamHeader } from './team/shared'
import TeamCards from './team/TeamCards'
import TeamLineup from './team/TeamLineup'

const TeamSkeleton = () => (
  <>
    <TeamHeader />
    <div className="mb-12 sm:mb-16">
      <div className="h-7 w-40 mx-auto rounded-lg bg-[#0E2044]/10 animate-pulse mb-8" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-6">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="bg-white/60 border border-white/70 rounded-2xl sm:rounded-3xl p-4 sm:p-6 flex flex-col items-center gap-3 animate-pulse"
          >
            <div className="w-20 h-20 sm:w-28 sm:h-28 rounded-full bg-[#0E2044]/10" />
            <div className="h-3 w-14 rounded bg-red-600/20" />
            <div className="h-4 w-28 rounded bg-[#0E2044]/15" />
            <div className="h-3 w-24 rounded bg-[#0E2044]/10" />
          </div>
        ))}
      </div>
    </div>
  </>
)

// Public /team page. Which design shows is chosen in /admin/team ("layout").
// For previewing: /team?view=cards  or  /team?view=lineup
const TeamPage = () => {
  const [data, setData] = useState(() => readCachedPublicTeam())
  const [params] = useSearchParams()

  useEffect(() => {
    let active = true
    const refresh = () => loadTeam({ urls: true }).then((res) => { if (active) setData(res) })
    refresh()
    const unsub = onTeamChanged(refresh)
    return () => { active = false; unsub() }
  }, [])

  const override = params.get('view')
  const view = override === 'lineup' || override === 'cards' ? override : data?.layout

  return (
    <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 pt-24 sm:pt-32 pb-14 sm:pb-20">
      {data === null ? (
        <TeamSkeleton />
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
