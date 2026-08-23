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
          <div className="selector-row">
            <NumberSelect
              label="Hit Points"
              level={selectedLevel}
              values={benchmarks.hp ?? {}}
              options={{ rangeScale: 0.7, minValue: 1 }}
            />
            <NumberSelect
              label="Perception"
              level={selectedLevel}
              values={benchmarks.perception ?? {}}
              options={{ rangeScale: 0.3, valuePrefix: '+' }}
            />
            <NumberSelect
              label="Armor Class"
              level={selectedLevel}
              values={benchmarks.ac ?? {}}
              options={{ rangeScale: 0.3, minValue: 1 }}
            />
          </div>

          <div className="selector-row selector-row--saves">
            <NumberSelect
              label="Reflex Save"
              level={selectedLevel}
              values={benchmarks.savingThrows ?? {}}
              options={{ rangeScale: 0.4, valuePrefix: '+' }}
            />
            <NumberSelect
              label="Fortitude Save"
              level={selectedLevel}
              values={benchmarks.savingThrows ?? {}}
              options={{ rangeScale: 0.4, valuePrefix: '+' }}
            />
            <NumberSelect
              label="Will Save"
              level={selectedLevel}
              values={benchmarks.savingThrows ?? {}}
              options={{ rangeScale: 0.4, valuePrefix: '+' }}
            />
          </div>
        </div>
      </section>
    </main>
  )
}

export default App
