import { STATS } from '../api'

export default function StatBars({ stats }) {
  return (
    <ul className="space-y-2">
      {STATS.map((name, i) => (
        <li key={name} className="flex items-center gap-2">
          <span className="w-20">{name}</span>
          <strong className="w-10">{stats[i]}</strong>
          <span
            aria-hidden="true"
            className="h-3 flex-1 rounded bg-gray-200 dark:bg-gray-600"
          >
            <span
              className="block h-3 rounded bg-red-600"
              style={{ width: `${(stats[i] / 255) * 100}%` }}
            />
          </span>
        </li>
      ))}
    </ul>
  )
}