import { useSearchParams } from 'react-router'
import { label, liveCatalogue, PAGE_SIZE, sampleCatalogue } from '../api'
import { useApp } from '../AppContext'
import PokemonCard from '../components/PokemonCard'
import { useAsync, useTitle } from '../hooks'
import { TYPES } from '../typeChart'

const NOTICES = {
  sample: 'You are viewing the classroom sample of 25 Pokémon.',
  fallback:
    'Live data could not be loaded, so this is the classroom sample of 25 Pokémon.',
}

export default function FieldGuide() {
  useTitle('Field guide')
  const { source, setSource } = useApp()
  const [params, setParams] = useSearchParams()
  const filters = {
    q: params.get('q') ?? '',
    type: TYPES.includes(params.get('type')) ? params.get('type') : '',
    sort: params.get('sort') === 'name' ? 'name' : 'number',
    page: Number(params.get('page')) || 1,
  }
  const list = params.get('view') === 'list'
  const live = source === 'live'

  const { data } = useAsync(
    async (signal) => {
      if (!live) return sampleCatalogue(filters)
      try {
        return await liveCatalogue(filters, signal)
      } catch (error) {
        if (!signal.aborted) setSource('fallback')
        throw error
      }
    },
    JSON.stringify([source, filters]),
  )

  function update(name, value, replace = false) {
    const next = new URLSearchParams(params)
    if (value) next.set(name, value)
    else next.delete(name)
    if (name !== 'page' && name !== 'view') next.delete('page')
    setParams(next, { replace })
  }

  const layout = list
    ? 'space-y-3'
    : 'grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4'

  return (
    <>
      <h1>Field guide</h1>

      <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-4">
        <label>
          Search name or number
          <input
            type="search"
            className="field"
            value={filters.q}
            onChange={(e) => update('q', e.target.value, true)}
          />
        </label>
        <label>
          Type
          <select
            className="field"
            value={filters.type}
            onChange={(e) => update('type', e.target.value)}
          >
            <option value="">All types</option>
            {TYPES.map((type) => (
              <option key={type} value={type}>{label(type)}</option>
            ))}
          </select>
        </label>
        <label>
          Sort by
          <select
            className="field"
            value={filters.sort}
            onChange={(e) => update('sort', e.target.value)}
          >
            <option value="number">Number</option>
            <option value="name">Name</option>
          </select>
        </label>
        <label>
          View
          <select
            className="field"
            value={list ? 'list' : 'grid'}
            onChange={(e) => update('view', e.target.value)}
          >
            <option value="grid">Grid</option>
            <option value="list">List</option>
          </select>
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          className="btn"
          onClick={() => setSource(live ? 'sample' : 'live')}
        >
          {live ? 'Use classroom sample' : 'Use live data'}
        </button>
        <p role="status">
          {data ? `${data.count} Pokémon found` : 'Loading Pokémon...'}
        </p>
      </div>

      {!live && (
        <p role="status" className="rounded-lg bg-yellow-200 p-3 text-gray-900">
          {NOTICES[source]}
        </p>
      )}

      {!data && (
        <div aria-hidden="true" className={layout}>
          {Array.from({ length: PAGE_SIZE }, (_, i) => (
            <div
              key={i}
              className={`animate-pulse rounded-lg bg-gray-200 motion-reduce:animate-none dark:bg-gray-700 ${list ? 'h-24' : 'h-72'}`}
            />
          ))}
        </div>
      )}

      {data?.count === 0 && (
        <div className="card space-y-3">
          <p>No Pokémon match your search.</p>
          <button className="btn" onClick={() => setParams({})}>
            Clear filters
          </button>
        </div>
      )}

      {data?.count > 0 && (
        <ul className={layout}>
          {data.items.map((pokemon) => (
            <PokemonCard key={pokemon.id} pokemon={pokemon} list={list} />
          ))}
        </ul>
      )}

      {data?.pages > 1 && (
        <nav
          aria-label="Pagination"
          className="flex items-center justify-center gap-3"
        >
          <button
            className="btn"
            disabled={data.page === 1}
            onClick={() => update('page', data.page - 1)}
          >
            Previous
          </button>
          <span>Page {data.page} of {data.pages}</span>
          <button
            className="btn"
            disabled={data.page === data.pages}
            onClick={() => update('page', data.page + 1)}
          >
            Next
          </button>
        </nav>
      )}
    </>
  )
}