export function filterRoster(roster, query, type) {
  const search = query.trim().toLowerCase().replace(/^#/, '')
  return roster.filter((pokemon) => {
    const matchesName = pokemon.name.includes(search.replaceAll(' ', '-'))
    const matchesNumber = pokemon.id === Number(search)
    const matchesType = type === '' || pokemon.types.includes(type)
    return (matchesName || matchesNumber) && matchesType
  })
}