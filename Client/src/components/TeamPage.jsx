import React from 'react'
import { useSearchParams } from 'react-router-dom'
import { TEAM_LAYOUT, TEAM_MEMBERS } from '../data/team'
import TeamCards from './team/TeamCards'
import TeamLineup from './team/TeamLineup'

// Public /team page — team members are managed in code (Client/src/data/team.js)
// with direct static image URLs from Client/public/Core members/.
// For previewing: /team?view=cards  or  /team?view=lineup
const TeamPage = () => {
  const [params] = useSearchParams()
  const override = params.get('view')
  const view = override === 'lineup' || override === 'cards' ? override : TEAM_LAYOUT

  return (
    <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 pt-24 sm:pt-32 pb-14 sm:pb-20">
      {TEAM_MEMBERS.length === 0 ? (
        <p className="text-center text-[#5E606B] py-24">Team details are coming soon.</p>
      ) : view === 'lineup' ? (
        <TeamLineup members={TEAM_MEMBERS} />
      ) : (
        <TeamCards members={TEAM_MEMBERS} />
      )}
    </div>
  )
}

export default TeamPage
