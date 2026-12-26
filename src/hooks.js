import { useEffect, useState } from 'react'

export function useLocalStorage(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? initial
    } catch {
      return initial
    }
  })

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value))
  }, [key, value])

  return [value, setValue]
}

export function useTitle(title) {
  useEffect(() => {
    document.title = `${title} | Pokédex Field Guide`
  }, [title])
}

export function useTheme() {
  const [saved, setSaved] = useLocalStorage('pokedex.theme.v1', null)
  const [systemDark, setSystemDark] = useState(
    () => matchMedia('(prefers-color-scheme: dark)').matches,
  )
  const dark = saved ? saved === 'dark' : systemDark

  useEffect(() => {
    const media = matchMedia('(prefers-color-scheme: dark)')
    const update = () => setSystemDark(media.matches)
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
  }, [dark])

  return [dark, () => setSaved(dark ? 'light' : 'dark')]
}

export function useAsync(load, key) {
  const [state, setState] = useState({})
  const [attempt, setAttempt] = useState(0)
  const fullKey = `${key}#${attempt}`

  useEffect(() => {
    let ignore = false
    const controller = new AbortController()

    async function loadData() {
      try {
        const data = await load(controller.signal)
        if (!ignore) setState({ key: fullKey, data })
      } catch (error) {
        if (!ignore) setState({ key: fullKey, error })
      }
    }

    loadData()
    return () => {
      ignore = true
      controller.abort()
    }
  }, [fullKey])

  function retry() {
    setAttempt((previous) => previous + 1)
  }

  const current = state.key === fullKey ? state : {}
  return { data: current.data, error: current.error, retry }
}