import { useState, type CSSProperties } from 'react'

const COLORS = [
  { name: 'Coral', value: '#e66b58' },
  { name: 'Sky', value: '#5d9cce' },
  { name: 'Sunshine', value: '#e9b64d' },
  { name: 'Mint', value: '#59a985' },
  { name: 'Lavender', value: '#9878c8' },
  { name: 'Rose', value: '#d66c99' },
] as const

type Color = (typeof COLORS)[number]['name']
type Guess = Color[]
type GameStatus = 'playing' | 'won' | 'lost'
type Feedback = { exact: number; misplaced: number }

const MAX_GUESSES = 10
const CODE_LENGTH = 4
const COLOR_BY_NAME = new Map(COLORS.map((color) => [color.name, color.value]))

function makeSecret(): Guess {
  return Array.from({ length: CODE_LENGTH }, () => {
    const color = COLORS[Math.floor(Math.random() * COLORS.length)]
    return color.name
  })
}

function scoreGuess(guess: Guess, secret: Guess): Feedback {
  let exact = 0
  const guessCounts = new Map<Color, number>()
  const secretCounts = new Map<Color, number>()

  guess.forEach((color, index) => {
    if (color === secret[index]) {
      exact += 1
    } else {
      guessCounts.set(color, (guessCounts.get(color) ?? 0) + 1)
      const secretColor = secret[index]
      secretCounts.set(secretColor, (secretCounts.get(secretColor) ?? 0) + 1)
    }
  })

  let misplaced = 0
  guessCounts.forEach((count, color) => {
    misplaced += Math.min(count, secretCounts.get(color) ?? 0)
  })

  return { exact, misplaced }
}

function App() {
  const [secret, setSecret] = useState<Guess>(makeSecret)
  const [guesses, setGuesses] = useState<Guess[]>([])
  const [draft, setDraft] = useState<(Color | null)[]>(Array(CODE_LENGTH).fill(null))
  const [selectedSlot, setSelectedSlot] = useState<number | null>(null)
  const [status, setStatus] = useState<GameStatus>('playing')
  const [rulesOpen, setRulesOpen] = useState(false)
  const [darkMode, setDarkMode] = useState(true)

  const toggleTheme = () => {
    const nextDarkMode = !darkMode
    setDarkMode(nextDarkMode)
    document.documentElement.dataset.theme = nextDarkMode ? 'dark' : 'light'
  }

  const startNewGame = () => {
    setSecret(makeSecret())
    setGuesses([])
    setDraft(Array(CODE_LENGTH).fill(null))
    setSelectedSlot(null)
    setStatus('playing')
  }

  const addColor = (color: Color) => {
    const slot = selectedSlot ?? draft.findIndex((item) => item === null)
    if (slot < 0) return

    const nextDraft = [...draft]
    nextDraft[slot] = color
    setDraft(nextDraft)
    const nextEmpty = nextDraft.findIndex((item, index) => index > slot && item === null)
    setSelectedSlot(nextEmpty >= 0 ? nextEmpty : null)
  }

  const clearDraft = () => {
    const lastFilled = draft.findLastIndex((color) => color !== null)
    if (lastFilled < 0) return
    const nextDraft = [...draft]
    nextDraft[lastFilled] = null
    setDraft(nextDraft)
    setSelectedSlot(lastFilled)
  }

  const submitGuess = () => {
    if (status !== 'playing' || draft.some((color) => color === null)) return

    const guess = draft.filter((color): color is Color => color !== null)
    const nextGuesses = [...guesses, guess]
    setGuesses(nextGuesses)
    setDraft(Array(CODE_LENGTH).fill(null))
    setSelectedSlot(null)

    if (guess.every((color, index) => color === secret[index])) {
      setStatus('won')
    } else if (nextGuesses.length === MAX_GUESSES) {
      setStatus('lost')
    }
  }

  const active = status === 'playing'
  const remaining = MAX_GUESSES - guesses.length

  return (
    <main className="page-shell">
      <header className="topbar">
        <a className="brand" href="#" aria-label="Mastermind home">
          <span className="brand-mark" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </span>
          <span>THE LOGIC CLUB</span>
        </a>
        <div className="topbar-actions">
          <button
            className="text-button theme-toggle"
            onClick={toggleTheme}
            aria-label={`Switch to ${darkMode ? 'light' : 'dark'} mode`}
            aria-pressed={darkMode}
          >
            {darkMode ? 'Light' : 'Dark'}
          </button>
          <button className="text-button rules-toggle" onClick={() => setRulesOpen(!rulesOpen)}>
            {rulesOpen ? 'Close rules' : 'How to play'}
          </button>
          <button className="new-game-button" onClick={startNewGame}>
            <span aria-hidden="true">+</span> New game
          </button>
        </div>
      </header>

      <section className="intro">
        <div className="eyebrow"><span /> THE CLASSIC CODE-BREAKING GAME</div>
        <h1>Master<span>mind.</span></h1>
        <p>Four colors. One secret code. Can you crack it?</p>
      </section>

      {rulesOpen && (
        <aside className="rules-card">
          <strong>How to play</strong>
          <p>
            Choose four colors, then submit your guess. A dark clue means a color is in the
            right spot; a light clue means it belongs somewhere else. Crack the code in ten
            turns. Colors can repeat.
          </p>
          <button className="rules-dismiss" onClick={() => setRulesOpen(false)} aria-label="Close rules">×</button>
        </aside>
      )}

      <div className="game-layout">
        <section className="game-card" aria-label="Mastermind game board">
          <div className="board-heading">
            <div>
              <span className="section-label">YOUR CODEBOOK</span>
              <h2>Break the code</h2>
            </div>
            <div className="attempt-counter">
              <span className="attempt-value">{String(guesses.length).padStart(2, '0')}</span>
              <span className="attempt-divider">/</span>
              <span>{MAX_GUESSES}</span>
              <small>TRIES</small>
            </div>
          </div>

          <div className="board-columns" aria-hidden="true">
            <span>GUESS</span>
            <span>YOUR CODE</span>
            <span>CLUES</span>
          </div>

          <div className="guess-list">
            {Array.from({ length: MAX_GUESSES }, (_, index) => {
              const guess = guesses[index]
              const isActiveRow = active && index === guesses.length
              const feedback = guess ? scoreGuess(guess, secret) : null
              const feedbackPins = feedback
                ? [...Array(feedback.exact).fill('exact'), ...Array(feedback.misplaced).fill('misplaced')]
                : []

              return (
                <div className={`guess-row${isActiveRow ? ' is-active' : ''}`} key={index}>
                  <span className={`guess-number${isActiveRow ? ' current-number' : ''}`}>
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <div className="code-slots" aria-label={guess ? `Guess ${index + 1}` : undefined}>
                    {Array.from({ length: CODE_LENGTH }, (_, slot) => {
                      const color = guess?.[slot] ?? (isActiveRow ? draft[slot] : null)
                      return (
                        <button
                          className={`peg-slot${color ? ' filled' : ''}${isActiveRow && selectedSlot === slot ? ' selected' : ''}`}
                          key={slot}
                          style={color ? { '--peg-color': COLOR_BY_NAME.get(color) } as CSSProperties : undefined}
                          aria-label={`${color ?? 'Empty'} peg, slot ${slot + 1}`}
                          aria-pressed={isActiveRow ? selectedSlot === slot : undefined}
                          disabled={!isActiveRow}
                          onClick={() => setSelectedSlot(slot)}
                        />
                      )
                    })}
                  </div>
                  <div className="clue-grid" aria-label={feedback ? `${feedback.exact} correct position, ${feedback.misplaced} wrong position` : 'No clues yet'}>
                    {Array.from({ length: CODE_LENGTH }, (_, pin) => (
                      <span className={`clue-pin ${feedbackPins[pin] ?? ''}`} key={pin} />
                    ))}
                  </div>
                </div>
              )
            })}
          </div>

          <div className="board-footer">
            <span><span className={`turn-indicator${active ? ' is-playing' : ''}`} /> {active ? `${remaining} ${remaining === 1 ? 'turn' : 'turns'} left` : 'Game complete'}</span>
            {status !== 'playing' && (
              <span className="secret-reveal">
                {status === 'won' ? 'CODE CRACKED' : 'THE CODE WAS'}
                <span className="reveal-pegs">
                  {secret.map((color, index) => (
                    <i key={index} style={{ '--peg-color': COLOR_BY_NAME.get(color) } as CSSProperties} />
                  ))}
                </span>
              </span>
            )}
          </div>
        </section>

        <aside className="side-panel">
          <section className="status-card" aria-live="polite">
            <div className="status-topline">
              <span className={`status-dot ${status}`} />
              <span>{status === 'playing' ? 'THE CODE IS SET' : status === 'won' ? 'WELL PLAYED' : 'OUT OF TURNS'}</span>
            </div>
            <h2>{status === 'playing' ? 'Ready when you are.' : status === 'won' ? 'You cracked it!' : 'So close.'}</h2>
            <p>
              {status === 'playing'
                ? 'Read the clues, spot the pattern, and trust your instincts.'
                : status === 'won'
                  ? `Solved in ${guesses.length} ${guesses.length === 1 ? 'guess' : 'guesses'}. Fancy another?`
                  : 'The code was hiding in plain sight. Give it another go.'}
            </p>
            {!active && <button className="play-again-button" onClick={startNewGame}>Play again <span aria-hidden="true">↗</span></button>}
          </section>

          <section className="palette-card">
            <div className="palette-heading">
              <div>
                <span className="section-label">PICK YOUR PEGS</span>
                <h3>Color palette</h3>
              </div>
              <span className="palette-count">06 COLORS</span>
            </div>
            <div className="palette">
              {COLORS.map(({ name, value }, index) => (
                <button
                  className="palette-color"
                  key={name}
                  onClick={() => addColor(name)}
                  disabled={!active}
                  aria-label={`Choose ${name}`}
                  title={name}
                >
                  <span className={`palette-peg color-${index + 1}`} style={{ '--peg-color': value } as CSSProperties} />
                  <span>{name}</span>
                </button>
              ))}
            </div>
            <div className="palette-actions">
              <button className="undo-button" onClick={clearDraft} disabled={!active || draft.every((color) => color === null)}>
                <span aria-hidden="true">↶</span> Undo
              </button>
              <button className="submit-button" onClick={submitGuess} disabled={!active || draft.some((color) => color === null)}>
                Submit guess <span aria-hidden="true">→</span>
              </button>
            </div>
            <p className="palette-hint">Pick a slot, then choose a color. Repeats are allowed.</p>
          </section>

          <section className="clue-key">
            <span className="section-label">READING THE CLUES</span>
            <div className="key-row"><i className="clue-pin exact" /><p><strong>Right color, right place</strong><br />A perfect match.</p></div>
            <div className="key-row"><i className="clue-pin misplaced" /><p><strong>Right color, wrong place</strong><br />It's in the code, just elsewhere.</p></div>
          </section>
          <footer className="side-note"><span>THINK IN PATTERNS</span><span>✳</span></footer>
        </aside>
      </div>
      <footer className="page-footer"><span>MADE FOR CURIOUS MINDS</span><span>EST. 1971 · REIMAGINED</span></footer>
    </main>
  )
}

export default App
