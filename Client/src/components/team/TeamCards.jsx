import React from 'react'
import { CardGrid, MemberCard, Section, TeamHeader } from './shared'

const TeamCards = ({ members }) => {
  const by = (t) => members.filter((m) => m.tier === t)
  const groups = [
    { id: 'c', title: 'C-Suite', size: 'lg', eager: true },
    { id: 'd', title: 'D-Suite & Deputies', size: 'md', eager: false },
    { id: 'core', title: 'Core Members', size: 'md', eager: false },
  ]
  return (
    <>
      <TeamHeader />
      {groups.map((g) =>
        by(g.id).length > 0 && (
          <Section key={g.id} title={g.title}>
            <CardGrid>
              {by(g.id).map((m) => <MemberCard key={m.id} m={m} size={g.size} eager={g.eager} />)}
            </CardGrid>
          </Section>
        )
      )}
    </>
  )
}

export default TeamCards
