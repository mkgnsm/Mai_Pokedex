import { useEffect, useRef } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router'
import { TEAM_SIZE, useApp } from '../AppContext'
import { useTheme } from '../hooks'

const linkStyle = ({ isActive }) =>
  `flex min-h-11 items-center rounded-lg px-3 ${
    isActive ? 'bg-white font-bold text-red-700 underline' : 'hover:bg-red-800'
  }`

export default function Layout() {
  const { team } = useApp()
  const [dark, toggleTheme] = useTheme()
  const { pathname } = useLocation()
  const main = useRef(null)

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  function skipToContent(event) {
    event.preventDefault()
    main.current.focus()
  }

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main"
        onClick={skipToContent}
        className="sr-only focus:not-sr-only focus:bg-yellow-400 focus:p-3 focus:text-gray-900"
      >
        Skip to main content
      </a>
      <header className="border-b-4 border-yellow-400 bg-red-700 text-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-2 p-3">
          <p className="mr-auto text-xl font-bold">Pokédex</p>
          <button className="btn" onClick={toggleTheme}>
            {dark ? 'Light theme' : 'Dark theme'}
          </button>
          <nav aria-label="Main" className="flex w-full flex-wrap gap-1">
            <NavLink to="/" end className={linkStyle}>Field guide</NavLink>
            <NavLink to="/team" className={linkStyle}>
              Team builder ({team.length}/{TEAM_SIZE})
            </NavLink>
            <NavLink to="/compare" className={linkStyle}>Compare</NavLink>
            <NavLink to="/quiz" className={linkStyle}>Quiz</NavLink>
          </nav>
        </div>
      </header>
      <main
        id="main"
        ref={main}
        tabIndex={-1}
        className="mx-auto w-full max-w-5xl flex-1 space-y-6 p-4"
      >
        <Outlet />
      </main>
      <footer className="p-4 text-center text-sm">
        Data and artwork from PokéAPI. Pokémon is a trademark of Nintendo,
        Creatures and GAME FREAK.
      </footer>
    </div>
  )
}