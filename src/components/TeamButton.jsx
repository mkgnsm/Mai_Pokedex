import { label } from '../api'
import { TEAM_SIZE, useApp } from '../AppContext'

export default function TeamButton({ pokemon }) {
  const { team, addToTeam, removeFromTeam } = useApp()
  const inTeam = team.some((p) => p.id === pokemon.id)
  const full = team.length >= TEAM_SIZE && !inTeam
  const name = <span className="sr-only"> {label(pokemon.name)}</span>

  if (inTeam) {
    return (
      <button className="btn" onClick={() => removeFromTeam(pokemon.id)}>
        ✓ Remove{name}
      </button>
    )
  }
  return (
    <button
      className="btn btn-main"
      disabled={full}
      onClick={() => addToTeam(pokemon)}
    >
      {full ? 'Team full (6/6)' : '+ Add'}
      {name}
    </button>
  )
}