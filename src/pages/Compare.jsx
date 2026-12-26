import { useSearchParams } from 'react-router'
import { artwork, fetchSummary, label, STATS, total } from '../api'
import { useApp } from '../AppContext'
import Matchups from '../components/Matchups'
import TypeBadge from '../components/TypeBadge'
import { useAsync, useTitle } from '../hooks'
import sample from '../sample.json'

function Selector({ side, value, other, options, onChange }) {
  return (
    <label className="flex-1">
      {side} Pokémon
      <select
        className="field"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {options.map((p) => (
          <option key={p.id} value={p.id} disabled={p.id === other}>
            {label(p.name)}
          </option>
        ))}
      </select>
    </label>
  )
}

function Side({ pokemon }) {
  return (
    <section className="card space-y-3">
      <img src={artwork(pokemon.id)} alt="" className="mx-auto size-40" />
      <h2>{label(pokemon.name)}</h2>
      <div className="flex gap-1">
        {pokemon.types.map((type) => <TypeBadge key={type} type={type} />)}
      </div>
      <p>Base stat total: <strong>{total(pokemon)}</strong></p>
      <Matchups types={pokemon.types} />
    </section>
  )
}

function Bar({ value, wins, left }) {
  return (
    <div className={`flex items-center gap-2 ${left ? 'flex-row-reverse' : ''}`}>
      <span className={`w-12 text-center ${wins ? 'font-bold' : ''}`}>
        {wins && <span role="img" aria-label="Higher">★</span>}
        {value}
      </span>
      <span
        aria-hidden="true"
        className={`flex h-3 flex-1 ${left ? 'justify-end' : ''}`}
      >
        <span
          className={`rounded ${wins ? 'bg-red-600' : 'bg-gray-400'}`}
          style={{ width: `${(value / 255) * 100}%` }}
        />
      </span>
    </div>
  )
}

export default function Compare() {
  useTitle('Compare')
  const { team } = useApp()
  const [params, setParams] = useSearchParams()
  const known = [...sample, ...team]
  const missing = ['a', 'b']
    .map((key) => Number(params.get(key)))
    .filter((id) => id && !known.some((p) => p.id === id))

  const { data: extra, error } = useAsync(
    (signal) => Promise.all(missing.map((id) => fetchSummary(id, signal))),
    missing.join(),
  )

  if (missing.length && !extra && !error) {
    return (
      <>
        <h1>Compare</h1>
        <p role="status">Loading...</p>
      </>
    )
  }

  const options = [
    ...new Map([...known, ...(extra ?? [])].map((p) => [p.id, p])).values(),
  ].sort((x, y) => x.id - y.id)
  const find = (key) => options.find((p) => p.id === Number(params.get(key)))
  const a = find('a') ?? options.find((p) => p !== find('b'))
  const chosenB = find('b')
  const b = chosenB && chosenB !== a ? chosenB : options.find((p) => p !== a)
  const choose = (first, second) => setParams({ a: first, b: second })

  const totalA = total(a)
  const totalB = total(b)
  const winner = totalA > totalB ? a : b
  const verdict =
    totalA === totalB
      ? `It is a tie at ${totalA}.`
      : `${label(winner.name)} has the higher total by ${Math.abs(totalA - totalB)}.`

  return (
    <>
      <h1>Compare</h1>
      {error && (
        <p role="alert">
          That Pokémon could not be loaded. Pick another one below.
        </p>
      )}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <Selector
          side="First"
          value={a.id}
          other={b.id}
          options={options}
          onChange={(id) => choose(id, b.id)}
        />
        <button className="btn btn-main" onClick={() => choose(b.id, a.id)}>
          Swap
        </button>
        <Selector
          side="Second"
          value={b.id}
          other={a.id}
          options={options}
          onChange={(id) => choose(a.id, id)}
        />
      </div>

      <section className="card space-y-3">
        <h2>Base stats</h2>
        <p>{label(a.name)} (left) and {label(b.name)} (right). ★ marks the higher value.</p>
        <ul className="space-y-3">
          {STATS.map((name, i) => (
            <li key={name}>
              <p className="text-center text-sm">{name}</p>
              <div className="grid grid-cols-2">
                <Bar left value={a.stats[i]} wins={a.stats[i] > b.stats[i]} />
                <Bar value={b.stats[i]} wins={b.stats[i] > a.stats[i]} />
              </div>
            </li>
          ))}
        </ul>
        <p role="status" className="text-center">
          <strong>Total: {totalA} vs {totalB}.</strong> {verdict}
        </p>
      </section>

      <div className="grid gap-6 md:grid-cols-2">
        <Side pokemon={a} />
        <Side pokemon={b} />
      </div>
    </>
  )
}