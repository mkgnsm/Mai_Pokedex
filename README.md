# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.



# Pokédex Field Guide

React app: Browse Pokémon, check type matchups, build a team of six, compare stats and play a "Whos a Pokemon" quiz.

Live URL: https://mai-pokedex.vercel.app

## CMD bashes

## Run it

```bash 
npm install
npm run dev
```

## Test and build

```bash
npm test
npm run build
npm run preview
```

## Data

- Live data comes from PokéAPI
- If API fails, the app uses 25 Pokémon saved in my `src/sample.json`

## Code based on the CodingBN slides

**src/Router.jsx**

Line 1 - 23; Session 51, slides 7, 14, 23, 32 - Routes
* Changed to a hash router, as the brief recommends

Line 25 - 27; Session 51, slide 8 - RouterProvider

**src/filterRoster.js**

Line 1 - 9; Session 47, slide 9 and Session 52, slide 18 - Search and type filter
* Added search by Pokédex number

**src/hooks.js**

Line 3 - 17; Session 49, slide 6 - Save to localStorage
* Reused for the team, theme and best score

Line 46 - 77; Session 49, slides 14 - 15 - Load data, ignore old requests, retry
* Added AbortController to cancel old requests

**src/api.js**

Line 24 - 35; Session 49, slide 14 
- Fetch and check response.ok
* Added a timeout and a cache

Line 131 - 132; Session 49, slide 17 
- Height and weight divided by 10

**src/pages/FieldGuide.jsx**

Line 57 - 78; Session 47, slide 8 - Search box and type menu
* Values are kept in the URL

Line 110 - 112; Session 47, slide 10 
- Result count

Line 132 - 139; Session 47, slides 10 - 11 
- Empty message and Clear filters

Line 143 - 145; Session 47, slide 4 
- One card per Pokémon

**src/pages/Detail.jsx**

Line 28 - 34; Session 51, slides 28 - 29 
- Read the ID and handle a missing one

Line 51 - 60; Session 49, slide 16 
- Error message and Try again

**src/pages/NotFound.jsx**

Line 1 - 12; Session 51, slide 17 
- Page not found

**src/components/PokemonCard.jsx**

Line 19 - 21; Session 51, slide 27 
- Link to each Pokémon

**src/components/Layout.jsx**

Line 41 - 48; Session 51, slide 19 - Navigation links
* Used NavLink to show the active page

**test/filterRoster.test.js**

Line 1 - 25 and 31 - 33; Session 52, slides 12 - 14, 22 - 23 
- Filter tests
* Added one test for searching by number
* 5 tests pass

## External sources (same like the assignment brief)

- PokéAPI: Pokémon data and artwork - https://pokeapi.co
- Vite: React starter template - https://vite.dev
- React Router: page routing - https://reactrouter.com
- Tailwind CSS: styling (simple design with Pokemon theme colour) - https://tailwindcss.com

