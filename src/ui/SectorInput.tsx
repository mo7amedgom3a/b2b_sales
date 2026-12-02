import { booking } from '../content/ar'
import { SECTORS } from '../lib/booking'

type SectorInputProps = {
  id: string
  value: string
  invalid?: boolean
  describedBy?: string
  onChange: (value: string) => void
}

/** Company sector. Picking «قطاع آخر» makes the form show its free-text `sectorOther` field. */
export function SectorInput({ id, value, invalid, describedBy, onChange }: SectorInputProps) {
  return (
    <select
      className="ma-select"
      id={id}
      name={id}
      required
      value={value}
      onChange={(event) => onChange(event.target.value)}
      aria-invalid={invalid || undefined}
      aria-describedby={describedBy}
    >
      <option value="">{booking.placeholders.sector}</option>
      {SECTORS.map((sector) => (
        <option value={sector.value} key={sector.value}>
          {sector.label}
        </option>
      ))}
    </select>
  )
}
