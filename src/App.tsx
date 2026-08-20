import './App.scss'
import NumberSelect from './components/NumberSelect'

function App() {
  const savingThrows = {
    extreme: '+29',
    high: '+24',
    moderate: '+20',
    low: '+15',
    terrible: '+9',
  }

  const hp = {
    extreme: '20-18',
    high: '15-14',
    moderate: '13-11',
    low: '10-7',
    terrible: '6-5',
  }

  return (
    <main className="builder-page">
      <section className="panel">
        <p className="eyebrow">PF2 Creature Builder</p>
        <h1>Stat benchmark selector</h1>

        <div className="controls">
          <NumberSelect
            label="Saving Throws"
            level={12}
            values={savingThrows}
            rangeScale={0.4}
          />
          <NumberSelect
            label="Hit Points"
            level={0}
            values={hp}
            rangeScale={0.7}
          />
        </div>
      </section>
    </main>
  )
}

export default App
