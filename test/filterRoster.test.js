import { test } from 'node:test'
import assert from 'node:assert/strict'
import { filterRoster } from '../src/filterRoster.js'

const roster = [
  { id: 1, name: 'bulbasaur', types: ['grass', 'poison'] },
  { id: 4, name: 'charmander', types: ['fire'] },
  { id: 7, name: 'squirtle', types: ['water'] },
]

function ids(records) {
  return records.map((pokemon) => pokemon.id)
}

test('squ and water match Squirtle', () => {
  assert.deepStrictEqual(ids(filterRoster(roster, 'squ', 'water')), [7])
})

test('squ and fire have no match', () => {
  assert.deepStrictEqual(ids(filterRoster(roster, 'squ', 'fire')), [])
})

test('search ignores extra spaces and capital letters', () => {
  assert.deepStrictEqual(ids(filterRoster(roster, '  SQU  ', '')), [7])
})

test('search works with a Pokédex number', () => {
  assert.deepStrictEqual(ids(filterRoster(roster, '4', '')), [4])
})

test('blank search and all types show the full roster', () => {
  assert.deepStrictEqual(ids(filterRoster(roster, '', '')), [1, 4, 7])
})