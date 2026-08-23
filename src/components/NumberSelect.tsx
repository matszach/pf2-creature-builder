import './NumberSelect.scss'

type TierKey = 'extreme' | 'high' | 'moderate' | 'low' | 'terrible'

type TierValue = string | number | null

type TierValues = Partial<Record<TierKey, TierValue>>

interface NumberSelectProps {
  label: string
  level: number | string
  values: TierValues
  rangeScale?: number
}

const tierConfig: Record<TierKey, { label: string; color: string }> = {
  extreme: { label: 'Extreme', color: '#ef4444' },
  high: { label: 'High', color: '#f97316' },
  moderate: { label: 'Moderate', color: '#facc15' },
  low: { label: 'Low', color: '#22c55e' },
  terrible: { label: 'Terrible', color: '#3b82f6' },
}

const tierOrder: TierKey[] = ['extreme', 'high', 'moderate', 'low', 'terrible']

function formatSignedNumber(value: number): string {
  return value > 0 ? `+${value}` : `${value}`
}

function parseNumericValues(rawValue: TierValue): number[] {
  if (rawValue === null || rawValue === undefined) return []

  if (typeof rawValue === 'number') return [rawValue]

  const trimmed = rawValue.trim()
  if (!trimmed) return []

  const match = trimmed.match(/^([+-]?\d+)\s*-\s*([+-]?\d+)$/)
  if (match) {
    const start = Number(match[1])
    const end = Number(match[2])
    const from = Math.min(start, end)
    const to = Math.max(start, end)

    return Array.from({ length: to - from + 1 }, (_, index) => from + index)
  }

  const numericValue = Number(trimmed)
  return Number.isFinite(numericValue) ? [numericValue] : []
}

function getTierColor(value: number, tierEntries: Array<{ key: TierKey; numbers: number[] }>) {
  const matchedTier = tierEntries.find(({ numbers }) => numbers.includes(value))
  if (matchedTier) {
    return tierConfig[matchedTier.key].color
  }

  return 'inherit'
}

function NumberSelect({ label, level, values, rangeScale = 0 }: NumberSelectProps) {
  const tierEntries = tierOrder
    .filter((key) => values[key] !== undefined && values[key] !== null)
    .map((key) => ({
      key,
      numbers: parseNumericValues(values[key] ?? null),
    }))
    .filter((entry) => entry.numbers.length > 0)

  const extremeEntry =
    tierEntries.find((entry) => entry.key === 'extreme') ??
    tierEntries[0] ??
    { key: 'extreme', numbers: [0] }

  const terribleEntry =
    tierEntries.find((entry) => entry.key === 'terrible') ??
    tierEntries[tierEntries.length - 1] ??
    { key: 'terrible', numbers: [0] }

  const extremeValue = Math.max(...extremeEntry.numbers)
  const terribleValue = Math.min(...terribleEntry.numbers)
  const midpoint = (extremeValue + terribleValue) / 2
  const spread = Number.isFinite(rangeScale) ? Math.abs(midpoint) * rangeScale : 0

  const minBound = Math.floor(terribleValue - spread)
  const maxBound = Math.ceil(extremeValue + spread)

  const options = Array.from(
    { length: maxBound - minBound + 1 },
    (_, index) => minBound + index,
  )

  const numericLevel = Number(level)
  const defaultValue =
    (Number.isFinite(numericLevel) &&
      options.find((value) => value === Math.round(numericLevel))) ??
    options.find((value) => value === Math.round((maxBound + minBound) / 2)) ??
    options[0] ??
    0

  return (
    <div className="tier-select">
      <div className="tier-select__header">
        <span className="tier-select__label">{label}</span>
      </div>

      <select value={String(defaultValue)} className="tier-select__control">
        {options.map((value) => {
          const color = getTierColor(value, tierEntries)

          return (
            <option key={value} value={String(value)} style={{ color }}>
              {formatSignedNumber(value)}
            </option>
          )
        })}
      </select>
    </div>
  )
}

export default NumberSelect
