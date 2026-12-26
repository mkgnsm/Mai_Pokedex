import { matchups } from '../typeChart'
import TypeBadge from './TypeBadge'

const NOTES = { 4: '4x', 2: '2x', 0.5: '1/2x', 0.25: '1/4x', 0: '0x' }

export default function Matchups({ types }) {
  return (
    <dl className="space-y-3">
      {Object.entries(matchups(types)).map(([group, list]) => (
        <div key={group}>
          <dt className="font-semibold">{group}</dt>
          <dd className="mt-1 flex flex-wrap gap-1">
            {list.length === 0 && 'None'}
            {list.map((m) => (
              <TypeBadge key={m.type} type={m.type} note={NOTES[m.value]} />
            ))}
          </dd>
        </div>
      ))}
    </dl>
  )
}