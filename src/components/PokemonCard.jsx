import { Link } from 'react-router'
import { artwork, dexNumber, label, total } from '../api'
import TeamButton from './TeamButton'
import TypeBadge from './TypeBadge'

export default function PokemonCard({ pokemon, list }) {
  return (
    <li
      className={`card flex gap-3 ${list ? 'flex-wrap items-center' : 'flex-col'}`}
    >
      <img
        src={artwork(pokemon.id)}
        alt=""
        className={list ? 'size-16' : 'mx-auto size-32'}
      />
      <div className="flex-1 space-y-2">
        <p className="text-sm">{dexNumber(pokemon.id)}</p>
        <h2>
          <Link to={`/pokemon/${pokemon.id}`} className="underline">
            {label(pokemon.name)}
          </Link>
        </h2>
        <div className="flex flex-wrap gap-1">
          {pokemon.types.map((type) => (
            <TypeBadge key={type} type={type} />
          ))}
        </div>
        <p className="text-sm">Base stat total: {total(pokemon)}</p>
      </div>
      <TeamButton pokemon={pokemon} />
    </li>
  )
}