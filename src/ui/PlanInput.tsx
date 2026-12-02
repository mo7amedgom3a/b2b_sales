import { booking } from '../content/ar'
import { PLANS } from '../lib/booking'

type PlanInputProps = {
  id: string
  value: string
  invalid?: boolean
  describedBy?: string
  onChange: (value: string) => void
}

/** The package the visitor wants (pre-selected from the team size until they pick one). */
export function PlanInput({ id, value, invalid, describedBy, onChange }: PlanInputProps) {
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
      <option value="">{booking.placeholders.plan}</option>
      {PLANS.map((plan) => (
        <option value={plan.value} key={plan.value}>
          {plan.label}
        </option>
      ))}
    </select>
  )
}
