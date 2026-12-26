import { useEffect, useState } from 'react'
import { artwork, label } from '../api'
import { useLocalStorage, useTitle } from '../hooks'
import sample from '../sample.json'

const ROUNDS = 8

function shuffle(list) {
  const copy = [...list]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

function newGame() {
  const rounds = shuffle(sample)
    .slice(0, ROUNDS)
    .map((answer) => {
      const others = shuffle(sample.filter((p) => p !== answer)).slice(0, 3)
      return { answer, choices: shuffle([answer, ...others]) }
    })
  return { rounds, index: 0, picked: null, score: 0, streak: 0, bestStreak: 0 }
}

export default function Quiz() {
  useTitle('Quiz')
  const [game, setGame] = useState(newGame)
  const [best, setBest] = useLocalStorage('pokedex.quiz.v1', 0)
  const { rounds, index, picked, score, streak, bestStreak } = game
  const round = rounds[index]

  function pick(choice) {
    if (!round || picked || !choice) return
    const correct = choice === round.answer
    const newStreak = correct ? streak + 1 : 0
    const newScore = score + (correct ? 1 : 0)
    setGame({
      ...game,
      picked: choice,
      score: newScore,
      streak: newStreak,
      bestStreak: Math.max(bestStreak, newStreak),
    })
    if (newScore > best) setBest(newScore)
  }

  function next() {
    setGame({ ...game, index: index + 1, picked: null })
  }

  useEffect(() => {
    function onKey(event) {
      if (event.ctrlKey || event.metaKey || event.altKey) return
      if (/^[1-4]$/.test(event.key)) pick(round?.choices[event.key - 1])
      if (event.key === 'Enter' && picked && event.target === document.body) {
        event.preventDefault()
        next()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  if (!round) {
    return (
      <>
        <h1>Quiz results</h1>
        <ul aria-live="polite" className="card space-y-2">
          <li>Score: <strong>{score} / {ROUNDS}</strong></li>
          <li>Accuracy: <strong>{Math.round((score / ROUNDS) * 100)}%</strong></li>
          <li>Best streak: <strong>{bestStreak}</strong></li>
          <li>Best score: <strong>{best} / {ROUNDS}</strong></li>
        </ul>
        <button autoFocus className="btn btn-main" onClick={() => setGame(newGame())}>
          Play again
        </button>
      </>
    )
  }

  const answerName = label(round.answer.name)
  const feedback =
    picked &&
    (picked === round.answer
      ? `Correct! It's ${answerName}.`
      : `Wrong. The correct answer is ${answerName}.`)

  function mark(choice) {
    if (!picked) return ''
    if (choice === round.answer) return ' ✓ Correct answer'
    return choice === picked ? ' ✗ Your answer' : ''
  }

  return (
    <>
      <h1>Who's that Pokémon?</h1>
      <p>
        Round {index + 1} of {ROUNDS} | Score: {score} | Streak: {streak} | Best
        streak: {bestStreak}
      </p>
      <div className="rounded-lg bg-yellow-200 p-4">
        <img
          key={round.answer.id}
          src={artwork(round.answer.id)}
          alt={picked ? answerName : 'Mystery Pokémon silhouette'}
          className={`mx-auto size-56 ${picked ? '' : 'brightness-0'}`}
        />
      </div>
      <ol className="grid gap-3 sm:grid-cols-2">
        {round.choices.map((choice, i) => (
          <li key={choice.id}>
            <button
              className={`btn w-full ${picked && choice === round.answer ? 'btn-main' : ''}`}
              aria-disabled={Boolean(picked)}
              onClick={() => pick(choice)}
            >
              {i + 1}. {label(choice.name)}
              {mark(choice)}
            </button>
          </li>
        ))}
      </ol>
      <p role="status" className="font-semibold">{feedback}</p>
      {picked && (
        <button autoFocus className="btn btn-main" onClick={next}>
          {index + 1 === ROUNDS ? 'See results' : 'Next'}
        </button>
      )}
      <p className="text-sm">Keys: 1 to 4 to answer, Enter to continue.</p>
    </>
  )
}