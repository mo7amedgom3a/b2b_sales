import { booking } from '../content/ar'
import { detectDialCountry, isInternationalPhone } from '../lib/booking'
import type { Country } from '../lib/countries'
import { toLatinDigits } from '../lib/digits'
import { CountrySelect } from './CountrySelect'

type PhoneInputProps = {
  /** Id of the number input (the field's <label> points at it). */
  id: string
  /** The typed number, without the dial code. */
  value: string
  /** ISO alpha-2 of the picked dial code. */
  country: string
  countries: readonly Country[]
  invalid?: boolean
  describedBy?: string
  onChange: (value: string) => void
  onCountryChange: (code: string) => void
}

/**
 * Mobile number with its calling code: a searchable dial-code picker (flag + `+966`)
 * and the national number. The group is laid out LTR so it reads like a phone
 * number. A number pasted with its own `+`/`00` prefix moves the picker to the
 * matching country, so the code and the number never disagree.
 */
export function PhoneInput({
  id,
  value,
  country,
  countries,
  invalid,
  describedBy,
  onChange,
  onCountryChange,
}: PhoneInputProps) {
  return (
    <div className="phone-input" dir="ltr">
      <CountrySelect
        id={`${id}-country`}
        variant="dial"
        label={booking.fields.phoneCountry}
        value={country}
        countries={countries}
        placeholder="+966"
        invalid={invalid}
        required
        onChange={(picked) => onCountryChange(picked.code)}
      />
      <input
        className="ma-input phone-input__number"
        id={id}
        name={id}
        type="tel"
        inputMode="tel"
        dir="ltr"
        autoComplete="tel-national"
        maxLength={20}
        required
        placeholder={booking.placeholders.phone}
        value={value}
        onChange={(event) => {
          const next = toLatinDigits(event.target.value)
          if (isInternationalPhone(next)) {
            const match = detectDialCountry(next, countries, country)
            if (match && match.code !== country) onCountryChange(match.code)
          }
          onChange(next)
        }}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
      />
    </div>
  )
}
