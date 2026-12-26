import { Link, useParams } from 'react-router'
import { artwork, dexNumber, fetchDetail, label, MAX_ID, total } from '../api'
import { useApp } from '../AppContext'
import Matchups from '../components/Matchups'
import StatBars from '../components/StatBars'
import TeamButton from '../components/TeamButton'
import TypeBadge from '../components/TypeBadge'
import { useAsync, useTitle } from '../hooks'
import sample from '../sample.json'
import NotFound from './NotFound'

function Facts({ facts }) {
  return (
    <dl className="grid grid-cols-2 gap-3">
      {facts
        .filter(([, value]) => value !== null && value !== '')
        .map(([name, value]) => (
          <div key={name}>
            <dt className="text-sm">{name}</dt>
            <dd className="font-semibold">{value}</dd>
          </div>
        ))}
    </dl>
  )
}

export default function Detail() {
  const id = Number(useParams().id)
  const valid = Number.isInteger(id) && id >= 1 && id <= MAX_ID
  return valid ? (
    <PokemonDetail key={id} id={id} />
  ) : (
    <NotFound title="Pokémon not found" />
  )
}

function PokemonDetail({ id }) {
  const { source } = useApp()
  const saved = sample.find((p) => p.id === id)
  const { data, error, retry } = useAsync(
    async (signal) =>
      source !== 'live' && saved ? saved : fetchDetail(id, signal),
    `${id}-${source}`,
  )
  const pokemon = data ?? (error && saved)
  useTitle(pokemon ? label(pokemon.name) : `Pokémon ${dexNumber(id)}`)

  if (error?.message === 'not-found') {
    return <NotFound title="Pokémon not found" />
  }
  if (error && !saved) {
    return (
      <div role="alert" className="space-y-3">
        <h1>Could not load this Pokémon</h1>
        <p>Check your connection and try again.</p>
        <button className="btn btn-main" onClick={retry}>Try again</button>{' '}
        <Link to="/" className="btn">Back to field guide</Link>
      </div>
    )
  }
  if (!pokemon) {
    return (
      <>
        <h1>Pokémon {dexNumber(id)}</h1>
        <p role="status">Loading...</p>
        <div className="h-72 animate-pulse rounded-lg bg-gray-200 motion-reduce:animate-none dark:bg-gray-700" />
      </>
    )
  }

  return (
    <>
      {pokemon === saved && (
        <p role="status" className="rounded-lg bg-yellow-200 p-3 text-gray-900">
          Showing saved classroom data.
        </p>
      )}
      <section className="card grid items-center gap-4 md:grid-cols-2">
        <img
          src={artwork(id)}
          alt={`${label(pokemon.name)} artwork`}
          className="mx-auto w-full max-w-72"
        />
        <div className="space-y-3">
          <p>{dexNumber(id)}</p>
          <h1>{label(pokemon.name)}</h1>
          <div className="flex gap-1">
            {pokemon.types.map((type) => (
              <TypeBadge key={type} type={type} />
            ))}
          </div>
          <p>{pokemon.description}</p>
          <Facts
            facts={[
              ['Height', `${pokemon.height} m`],
              ['Weight', `${pokemon.weight} kg`],
              ['Abilities', pokemon.abilities.map(label).join(', ')],
              ['Habitat', pokemon.habitat ? label(pokemon.habitat) : 'Unknown'],
            ]}
          />
          <div className="flex gap-2">
            <TeamButton pokemon={pokemon} />
            <Link to={`/compare?a=${id}`} className="btn">Compare</Link>
          </div>
        </div>
      </section>

      <div className="grid gap-6 md:grid-cols-2">
        <section className="card space-y-3">
          <h2>Base stats</h2>
          <StatBars stats={pokemon.stats} />
          <p>Total: <strong>{total(pokemon)}</strong></p>
        </section>
        <section className="card space-y-3">
          <h2>Type matchups</h2>
          <Matchups types={pokemon.types} />
        </section>
        <section className="card space-y-3">
          <h2>Evolution</h2>
          {pokemon.evolution.length === 1 && <p>Does not evolve.</p>}
          <ol className="space-y-2">
            {pokemon.evolution.map((e) => (
              <li key={e.id} style={{ marginLeft: `${e.stage}rem` }}>
                {e.how && <p className="text-sm">↓ {e.how}</p>}
                <Link
                  to={`/pokemon/${e.id}`}
                  aria-current={e.id === id ? 'page' : undefined}
                  className={`btn gap-2 ${e.id === id ? 'btn-main' : ''}`}
                >
                  <img src={artwork(e.id)} alt="" className="size-10" />
                  {label(e.name)}
                  {e.id === id && ' (current)'}
                </Link>
              </li>
            ))}
          </ol>
        </section>
        <section className="card space-y-3">
          <h2>Training</h2>
          <Facts
            facts={[
              ['Egg groups', pokemon.eggGroups.map(label).join(', ')],
              ['Growth rate', pokemon.growthRate && label(pokemon.growthRate)],
              ['Capture rate', pokemon.captureRate],
              ['Base happiness', pokemon.happiness],
            ]}
          />
        </section>
      </div>
    </>
  )
}