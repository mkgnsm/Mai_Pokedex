import { useRef } from 'react'
import { artwork, label, total } from '../api'
import { TEAM_SIZE, useApp } from '../AppContext'
import StatBars from '../components/StatBars'
import TeamButton from '../components/TeamButton'
import TypeBadge from '../components/TypeBadge'
import { useTitle } from '../hooks'
import sample from '../sample.json'
import { analyseTeam, TYPES } from '../typeChart'

export default function Team() {
  useTitle('Team builder')
  const { team, clearTeam } = useApp()
  const picker = useRef(null)
  const { covered, uncovered, weaknesses, averages } = analyseTeam(team)
  const averageTotal = team.length
    ? Math.round(team.reduce((sum, p) => sum + total(p), 0) / team.length)
    : 0

  function goToPicker() {
    picker.current.scrollIntoView()
    picker.current.focus({ preventScroll: true })
  }

  function confirmClear() {
    if (window.confirm('Remove every Pokémon from your team?')) clearTeam()
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1>Team builder</h1>
        <button className="btn" disabled={!team.length} onClick={confirmClear}>
          Clear team
        </button>
      </div>

      <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
        {Array.from({ length: TEAM_SIZE }, (_, i) => team[i]).map((p, i) =>
          p ? (
            <li key={p.id} className="card flex flex-col gap-2 text-center">
              <img src={artwork(p.id)} alt="" className="mx-auto size-20" />
              <p className="flex-1 font-semibold">{label(p.name)}</p>
              <TeamButton pokemon={p} />
            </li>
          ) : (
            <li key={`empty-${i}`}>
              <button className="btn h-full min-h-40 w-full" onClick={goToPicker}>
                Slot {i + 1}: choose a Pokémon
              </button>
            </li>
          ),
        )}
      </ul>

      <section className="card space-y-3">
        <h2>Summary</h2>
        <ul aria-live="polite" className="grid gap-2 sm:grid-cols-2">
          <li>Members: <strong>{team.length} / {TEAM_SIZE}</strong></li>
          <li>Average base stat total: <strong>{averageTotal}</strong></li>
          <li>Super-effective coverage: <strong>{covered.length} / {TYPES.length}</strong></li>
          <li>Shared weaknesses: <strong>{weaknesses.length}</strong></li>
        </ul>
      </section>

      <div className="grid gap-6 md:grid-cols-2">
        <section className="card space-y-3">
          <h2>Type coverage</h2>
          <h3 className="font-semibold">✓ Covered ({covered.length})</h3>
          <div className="flex flex-wrap gap-1">
            {covered.length === 0 && 'None yet'}
            {covered.map((type) => <TypeBadge key={type} type={type} />)}
          </div>
          <h3 className="font-semibold">✗ Not covered ({uncovered.length})</h3>
          <div className="flex flex-wrap gap-1">
            {uncovered.length === 0 && 'None'}
            {uncovered.map((type) => <TypeBadge key={type} type={type} />)}
          </div>
        </section>
        <section className="card space-y-3">
          <h2>Shared weaknesses</h2>
          <div className="flex flex-wrap gap-1">
            {weaknesses.length === 0 && 'None'}
            {weaknesses.map((w) => (
              <TypeBadge key={w.type} type={w.type} note={`${w.count} members`} />
            ))}
          </div>
          <h2>Average base stats</h2>
          <StatBars stats={averages} />
        </section>
      </div>

      <section className="space-y-3">
        <h2 ref={picker} tabIndex={-1}>Choose Pokémon</h2>
        <p>You can also add any Pokémon from the field guide.</p>
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-5">
          {sample.map((p) => (
            <li key={p.id} className="card flex flex-col gap-2 text-center">
              <img src={artwork(p.id)} alt="" className="mx-auto size-16" />
              <p>{label(p.name)}</p>
              <TeamButton pokemon={p} />
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}