import { filterRoster } from './filterRoster'
import sample from './sample.json'

const API = 'https://pokeapi.co/api/v2'
const ART =
  'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork'
const cache = new Map()

export const MAX_ID = 1025
export const PAGE_SIZE = 12
export const STATS = ['HP', 'Attack', 'Defense', 'Sp. Atk', 'Sp. Def', 'Speed']

export const artwork = (id) => `${ART}/${id}.png`
export const dexNumber = (id) => `#${String(id).padStart(4, '0')}`
export const total = (pokemon) => pokemon.stats.reduce((sum, n) => sum + n, 0)
export const label = (text) =>
  text
    .split('-')
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join(' ')

const idFromUrl = (url) => Number(url.split('/').at(-2))

async function getJson(path, signal) {
  if (cache.has(path)) return cache.get(path)
  const response = await fetch(`${API}/${path}`, {
    signal: AbortSignal.any([signal, AbortSignal.timeout(8000)]),
  })
  if (!response.ok) {
    throw new Error(response.status === 404 ? 'not-found' : 'network')
  }
  const data = await response.json()
  cache.set(path, data)
  return data
}

const toSummary = (data) => ({
  id: data.id,
  name: data.species.name,
  types: data.types.map((t) => t.type.name),
  stats: data.stats.map((s) => s.base_stat),
})

export async function fetchSummary(id, signal) {
  return toSummary(await getJson(`pokemon/${id}`, signal))
}

function sortRoster(list, sort) {
  return [...list].sort((a, b) =>
    sort === 'name' ? a.name.localeCompare(b.name) : a.id - b.id,
  )
}

function paginate(list, page) {
  const pages = Math.max(1, Math.ceil(list.length / PAGE_SIZE))
  const current = Math.min(Math.max(page, 1), pages)
  const start = (current - 1) * PAGE_SIZE
  return {
    count: list.length,
    pages,
    page: current,
    items: list.slice(start, start + PAGE_SIZE),
  }
}

export function sampleCatalogue({ q, type, sort, page }) {
  return paginate(sortRoster(filterRoster(sample, q, type), sort), page)
}

export async function liveCatalogue({ q, type, sort, page }, signal) {
  const [species, typeData] = await Promise.all([
    getJson(`pokemon-species?limit=${MAX_ID}`, signal),
    type && getJson(`type/${type}`, signal),
  ])
  let list = species.results.map((s) => ({ id: idFromUrl(s.url), name: s.name }))
  if (typeData) {
    const ids = new Set(typeData.pokemon.map((p) => idFromUrl(p.pokemon.url)))
    list = list.filter((p) => ids.has(p.id))
  }
  const result = paginate(sortRoster(filterRoster(list, q, ''), sort), page)
  const items = await Promise.all(
    result.items.map((p) => fetchSummary(p.id, signal)),
  )
  return { ...result, items }
}

function requirement(detail) {
  if (!detail) return ''
  const parts = []
  if (detail.min_level) parts.push(`Level ${detail.min_level}`)
  else if (detail.trigger?.name === 'trade') parts.push('Trade')
  else if (detail.item) parts.push(`Use ${label(detail.item.name)}`)
  else if (detail.trigger) parts.push(label(detail.trigger.name))
  if (detail.held_item) parts.push(`holding ${label(detail.held_item.name)}`)
  if (detail.min_happiness) parts.push(`happiness ${detail.min_happiness}+`)
  if (detail.min_affection) parts.push(`affection ${detail.min_affection}+`)
  if (detail.min_beauty) parts.push(`beauty ${detail.min_beauty}+`)
  if (detail.known_move) parts.push(`knowing ${label(detail.known_move.name)}`)
  if (detail.known_move_type)
    parts.push(`knowing a ${label(detail.known_move_type.name)} move`)
  if (detail.location) parts.push(`at ${label(detail.location.name)}`)
  if (detail.time_of_day) parts.push(`(${detail.time_of_day})`)
  return parts.join(' ')
}

function flattenChain(node, stage = 0) {
  return [
    {
      id: idFromUrl(node.species.url),
      name: node.species.name,
      stage,
      how: requirement(node.evolution_details[0]),
    },
    ...node.evolves_to.flatMap((next) => flattenChain(next, stage + 1)),
  ]
}

export async function fetchDetail(id, signal) {
  const [data, species] = await Promise.all([
    getJson(`pokemon/${id}`, signal),
    getJson(`pokemon-species/${id}`, signal),
  ])
  const chain = await getJson(
    `evolution-chain/${idFromUrl(species.evolution_chain.url)}`,
    signal,
  )
  const entry = species.flavor_text_entries.find((f) => f.language.name === 'en')
  return {
    ...toSummary(data),
    description: entry?.flavor_text.replace(/\s+/g, ' ') ?? 'No description yet.',
    height: data.height / 10,
    weight: data.weight / 10,
    abilities: [...new Set(data.abilities.map((a) => a.ability.name))],
    habitat: species.habitat?.name ?? null,
    eggGroups: species.egg_groups.map((g) => g.name),
    growthRate: species.growth_rate?.name ?? null,
    captureRate: species.capture_rate,
    happiness: species.base_happiness,
    evolution: flattenChain(chain.chain),
  }
}