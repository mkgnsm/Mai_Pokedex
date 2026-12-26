const CHART = {
  normal: { half: ['rock', 'steel'], zero: ['ghost'] },
  fire: { double: ['grass', 'ice', 'bug', 'steel'], half: ['fire', 'water', 'rock', 'dragon'] },
  water: { double: ['fire', 'ground', 'rock'], half: ['water', 'grass', 'dragon'] },
  electric: { double: ['water', 'flying'], half: ['electric', 'grass', 'dragon'], zero: ['ground'] },
  grass: { double: ['water', 'ground', 'rock'], half: ['fire', 'grass', 'poison', 'flying', 'bug', 'dragon', 'steel'] },
  ice: { double: ['grass', 'ground', 'flying', 'dragon'], half: ['fire', 'water', 'ice', 'steel'] },
  fighting: { double: ['normal', 'ice', 'rock', 'dark', 'steel'], half: ['poison', 'flying', 'psychic', 'bug', 'fairy'], zero: ['ghost'] },
  poison: { double: ['grass', 'fairy'], half: ['poison', 'ground', 'rock', 'ghost'], zero: ['steel'] },
  ground: { double: ['fire', 'electric', 'poison', 'rock', 'steel'], half: ['grass', 'bug'], zero: ['flying'] },
  flying: { double: ['grass', 'fighting', 'bug'], half: ['electric', 'rock', 'steel'] },
  psychic: { double: ['fighting', 'poison'], half: ['psychic', 'steel'], zero: ['dark'] },
  bug: { double: ['grass', 'psychic', 'dark'], half: ['fire', 'fighting', 'poison', 'flying', 'ghost', 'steel', 'fairy'] },
  rock: { double: ['fire', 'ice', 'flying', 'bug'], half: ['fighting', 'ground', 'steel'] },
  ghost: { double: ['psychic', 'ghost'], half: ['dark'], zero: ['normal'] },
  dragon: { double: ['dragon'], half: ['steel'], zero: ['fairy'] },
  dark: { double: ['psychic', 'ghost'], half: ['fighting', 'dark', 'fairy'] },
  steel: { double: ['ice', 'rock', 'fairy'], half: ['fire', 'water', 'electric', 'steel'] },
  fairy: { double: ['fighting', 'dragon', 'dark'], half: ['fire', 'poison', 'steel'] },
}

export const TYPES = Object.keys(CHART)

export const TYPE_COLOURS = {
  normal: '#9fa19f', fire: '#e62829', water: '#2980ef', electric: '#fac000',
  grass: '#3fa129', ice: '#3dcef3', fighting: '#ff8000', poison: '#9141cb',
  ground: '#915121', flying: '#81b9ef', psychic: '#ef4179', bug: '#91a119',
  rock: '#afa981', ghost: '#704170', dragon: '#5060e1', dark: '#624d4e',
  steel: '#60a1b8', fairy: '#ef70ef',
}

export function multiplier(attack, defenders) {
  const { double = [], half = [], zero = [] } = CHART[attack]
  return defenders.reduce((result, type) => {
    if (zero.includes(type)) return 0
    if (double.includes(type)) return result * 2
    if (half.includes(type)) return result / 2
    return result
  }, 1)
}

export function matchups(defenders) {
  const all = TYPES.map((type) => ({ type, value: multiplier(type, defenders) }))
  return {
    'Weak to': all.filter((m) => m.value > 1).sort((a, b) => b.value - a.value),
    'Resistant to': all
      .filter((m) => m.value > 0 && m.value < 1)
      .sort((a, b) => a.value - b.value),
    'Immune to': all.filter((m) => m.value === 0),
  }
}

export function analyseTeam(team) {
  const attacks = new Set(team.flatMap((p) => p.types))
  const covered = TYPES.filter((type) =>
    [...attacks].some((attack) => multiplier(attack, [type]) > 1),
  )
  return {
    covered,
    uncovered: TYPES.filter((type) => !covered.includes(type)),
    weaknesses: TYPES.map((type) => ({
      type,
      count: team.filter((p) => multiplier(type, p.types) > 1).length,
    })).filter((w) => w.count >= 2),
    averages: [0, 1, 2, 3, 4, 5].map((i) =>
      team.length
        ? Math.round(team.reduce((sum, p) => sum + p.stats[i], 0) / team.length)
        : 0,
    ),
  }
}