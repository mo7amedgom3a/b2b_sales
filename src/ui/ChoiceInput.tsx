type ChoiceInputProps = {
  id: string
  value: string
  options: readonly { readonly value: string; readonly label: string }[]
  placeholder: string
  required?: boolean
  invalid?: boolean
  describedBy?: string
  onChange: (value: string) => void
}

/** A plain native select over one of the booking option lists (job title, decision partner, start time). */
export function ChoiceInput({ id, value, options, placeholder, required, invalid, describedBy, onChange }: ChoiceInputProps) {
  return (
    <select
      className="ma-select"
      id={id}
      name={id}
      required={required}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      aria-invalid={invalid || undefined}
      aria-describedby={describedBy}
    >
      <option value="">{placeholder}</option>
      {options.map((option) => (
        <option value={option.value} key={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  )
}
