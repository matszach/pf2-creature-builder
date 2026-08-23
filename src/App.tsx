import { useEffect, useState } from 'react'
import './App.scss'
import NumberSelect from './components/NumberSelect'
import { getBenchmarks, type BenchmarksByLevel } from './utils/benchmarks'

function App() {
  const [selectedLevel, setSelectedLevel] = useState(-1)
  const [benchmarks, setBenchmarks] = useState<BenchmarksByLevel>({})
  const creatureLevels = Array.from({ length: 26 }, (_, index) => index - 1)

  useEffect(() => {
    void getBenchmarks(selectedLevel).then(setBenchmarks)
  }, [selectedLevel])

  return (
    <main className="builder-page">
      <section className="panel">
        <div className="page-header">
          <div>
            <p className="eyebrow">PF2 Creature Builder</p>
            <h1>Stat benchmark selector</h1>
          </div>

          <label className="creature-select">
            <span className="creature-select__label">Level</span>
            <select
              value={String(selectedLevel)}
              onChange={(event) => setSelectedLevel(Number(event.target.value))}
              className="creature-select__control"
            >
              {creatureLevels.map((level) => (
                <option key={level} value={String(level)}>
                  {level}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="controls">
          <NumberSelect
            label="Saving Throws"
            level={selectedLevel}
            values={benchmarks.savingThrows ?? {}}
            options={{ rangeScale: 0.4, valuePrefix: '+' }}
          />
          <NumberSelect
            label="Hit Points"
            level={selectedLevel}
            values={benchmarks.hp ?? {}}
            options={{ rangeScale: 0.7, minValue: 1 }}
          />
        </div>
      </section>
    </main>
  )
}

export default App
