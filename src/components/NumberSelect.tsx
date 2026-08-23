import './NumberSelect.scss'

type TierKey = 'extreme' | 'high' | 'moderate' | 'low' | 'terrible'

type TierValue = string | number | null

type TierValues = Partial<Record<TierKey, TierValue>>

interface NumberSelectOptions {
  rangeScale?: number
  minValue?: number
  valuePrefix?: '+' | ''
}

interface NumberSelectProps {
  label: string
  level: number | string
  values: TierValues
  options?: NumberSelectOptions
}

const tierConfig: Record<TierKey, { label: string; color: string }> = {
  extreme: { label: 'Extreme', color: '#ef4444' },
  high: { label: 'High', color: '#f97316' },
  moderate: { label: 'Moderate', color: '#facc15' },
  low: { label: 'Low', color: '#22c55e' },
  terrible: { label: 'Terrible', color: '#3b82f6' },
}

const tierOrder: TierKey[] = ['extreme', 'high', 'moderate', 'low', 'terrible']

function formatSignedNumber(value: number, valuePrefix: '+' | ''): string {
  if (valuePrefix === '+') {
    return value > 0 ? `+${value}` : `${value}`
  }

  return `${value}`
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

function NumberSelect({ label, values, options }: NumberSelectProps) {
  const rangeScale = options?.rangeScale ?? 0
  const minValue = options?.minValue ?? Number.NEGATIVE_INFINITY
  const valuePrefix = options?.valuePrefix ?? ''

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

  const minBound = Math.max(Math.floor(terribleValue - spread), minValue)
  const maxBound = Math.ceil(extremeValue + spread)

  const valuesRange = Array.from(
    { length: maxBound - minBound + 1 },
    (_, index) => minBound + index,
  )

  const allValues = tierEntries.flatMap((entry) => entry.numbers)
  const sortedValues = [...allValues].sort((a, b) => a - b)
  const medianValue =
    sortedValues.length === 0
      ? 0
      : sortedValues.length % 2 === 0
        ? (sortedValues[sortedValues.length / 2 - 1] + sortedValues[sortedValues.length / 2]) / 2
        : sortedValues[Math.floor(sortedValues.length / 2)]

  const defaultValue =
    valuesRange.find((value) => value === Math.round(medianValue)) ??
    valuesRange[0] ??
    0

  return (
    <div className="tier-select">
      <div className="tier-select__header">
        <span className="tier-select__label">{label}</span>
      </div>

      <select value={String(defaultValue)} className="tier-select__control">
        {valuesRange.map((value) => {
          const color = getTierColor(value, tierEntries)

          return (
            <option key={value} value={String(value)} style={{ color }}>
              {formatSignedNumber(value, valuePrefix)}
            </option>
          )
        })}
      </select>
    </div>
  )
}

export default NumberSelect
