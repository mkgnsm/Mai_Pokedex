import { createContext, useContext, useState } from 'react'
import { useLocalStorage } from './hooks'

const AppContext = createContext(null)
export const TEAM_SIZE = 6

export function AppProvider({ children }) {
  const [team, setTeam] = useLocalStorage('pokedex.team.v1', [])
  const [source, setSource] = useState('live')

  function addToTeam({ id, name, types, stats }) {
    setTeam((old) =>
      old.length >= TEAM_SIZE || old.some((p) => p.id === id)
        ? old
        : [...old, { id, name, types, stats }],
    )
  }

  function removeFromTeam(id) {
    setTeam((old) => old.filter((p) => p.id !== id))
  }

  const value = {
    team,
    addToTeam,
    removeFromTeam,
    clearTeam: () => setTeam([]),
    source,
    setSource,
  }

  return <AppContext value={value}>{children}</AppContext>
}

export const useApp = () => useContext(AppContext)