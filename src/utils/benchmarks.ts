export interface BenchmarkRow {
  [key: string]: string | number | null
}

export interface BenchmarkFile {
  name: string
  source: string
  description: string
  columns: string[]
  rows: BenchmarkRow[]
}

export interface BenchmarkSet {
  [key: string]: string | number | null
}

export interface BenchmarksByLevel {
  hp?: BenchmarkSet
  ac?: BenchmarkSet
  savingThrows?: BenchmarkSet
  perception?: BenchmarkSet
  skills?: BenchmarkSet
  armorClass?: BenchmarkSet
  hitPoints?: BenchmarkSet
  areaDamage?: BenchmarkSet
  strikeAttackBonus?: BenchmarkSet
  strikeDamage?: BenchmarkSet
  spellDcAndAttack?: BenchmarkSet
  safeItems?: BenchmarkSet
  resistancesAndWeaknesses?: BenchmarkSet
  abilityModifierScales?: BenchmarkSet
  [key: string]: BenchmarkSet | undefined
}

export type BenchmarkMap = Record<string, BenchmarkFile>

const fileKeyAliases: Record<string, string> = {
  'hit-points': 'hp',
  'armor-class': 'ac',
  'saving-throws': 'savingThrows',
  perception: 'perception',
  skills: 'skills',
  'ability-modifier-scales': 'abilityModifierScales',
  'resistances-and-weaknesses': 'resistancesAndWeaknesses',
  'safe-items': 'safeItems',
  'spell-dc-and-attack': 'spellDcAndAttack',
  'strike-attack-bonus': 'strikeAttackBonus',
  'strike-damage': 'strikeDamage',
  'area-damage': 'areaDamage',
}

let benchmarkPromise: Promise<BenchmarkMap> | null = null

export async function fetchBenchmarks(): Promise<BenchmarkMap> {
  if (benchmarkPromise) {
    return benchmarkPromise
  }

  benchmarkPromise = Promise.resolve(
    Object.entries(
      import.meta.glob('../../data/*.json', {
        eager: true,
        import: 'default',
      }),
    ).reduce<BenchmarkMap>((accumulator, [filePath, moduleValue]) => {
      const fileName = filePath.split('/').pop()?.replace(/\.json$/, '')

      if (!fileName) {
        return accumulator
      }

      accumulator[fileName] = moduleValue as BenchmarkFile
      return accumulator
    }, {}),
  )

  return benchmarkPromise
}

function getRowForLevel(file: BenchmarkFile, level: number): BenchmarkRow | undefined {
  const levelKey = 'level'

  return file.rows.find((row) => {
    const rowLevel = row[levelKey]
    return Number(rowLevel) === level
  })
}

export async function getBenchmarks(level: number): Promise<BenchmarksByLevel> {
  const files = await fetchBenchmarks()

  return Object.entries(files).reduce<BenchmarksByLevel>((accumulator, [fileKey, file]) => {
    const outputKey = fileKeyAliases[fileKey] ?? fileKey
    const row = getRowForLevel(file, level)

    if (!row) {
      return accumulator
    }

    const values = Object.entries(row).reduce<BenchmarkSet>((result, [key, value]) => {
      if (key === 'level' || key === 'creature_level') {
        return result
      }

      result[key] = value
      return result
    }, {})

    accumulator[outputKey] = values
    return accumulator
  }, {})
}
