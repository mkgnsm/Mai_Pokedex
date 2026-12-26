import { label } from '../api'
import { TYPE_COLOURS } from '../typeChart'

export default function TypeBadge({ type, note }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-gray-400 px-2 py-0.5 text-sm">
      <span
        aria-hidden="true"
        className="size-3 rounded-full"
        style={{ backgroundColor: TYPE_COLOURS[type] }}
      />
      {label(type)}
      {note && <strong>{note}</strong>}
    </span>
  )
}