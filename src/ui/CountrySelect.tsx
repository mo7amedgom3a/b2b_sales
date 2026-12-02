import { Check, ChevronDown, Globe } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import type { ChangeEvent, KeyboardEvent } from 'react'
import { useCoarsePointer } from '../hooks/useCoarsePointer'
import { cn } from '../lib/cx'
import type { Country } from '../lib/countries'
import { toLatinDigits } from '../lib/digits'

type CountrySelectProps = {
  id: string
  value: string
  countries: readonly Country[]
  placeholder: string
  invalid?: boolean
  describedBy?: string
  required?: boolean
  /** `dial`: a compact calling-code picker shown beside a phone number (`+966`). */
  variant?: 'name' | 'dial'
  /** Accessible name when the picker has no visible <label> of its own. */
  label?: string
  onChange: (country: Country) => void
}

const DIACRITICS = /[\u064B-\u0652\u0670\u0640]/g

function flagUrl(code: string, width: 40 | 80 = 40) {
  return `https://flagcdn.com/w${width}/${code.toLowerCase()}.png`
}

/** Small decorative flag; the country name/code next to it carries the meaning. */
function CountryFlag({ code }: { code: string }) {
  return (
    <img
      className="country-select__flag"
      src={flagUrl(code)}
      srcSet={`${flagUrl(code, 80)} 2x`}
      width={20}
      height={15}
      alt=""
      loading="lazy"
      decoding="async"
      onError={(event) => {
        event.currentTarget.style.visibility = 'hidden'
      }}
    />
  )
}

/** Arabic-aware search key: ignores hamza/marks and matches Arabic, English, code and dial. */
function searchKey(value: string): string {
  return toLatinDigits(value)
    .toLowerCase()
    .replace(DIACRITICS, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/\s+/g, ' ')
    .trim()
}

/**
 * Searchable country combobox (ARIA 1.2 pattern).
 *
 * The input doubles as the search box: while the list is open it shows the
 * query (empty = all countries), and on close it restores the committed
 * country name. Selection only comes from the listbox, so the form value is
 * always a real alpha-2 code.
 */
export function CountrySelect({
  id,
  value,
  countries,
  placeholder,
  invalid,
  describedBy,
  required,
  variant = 'name',
  label,
  onChange,
}: CountrySelectProps) {
  const dial = variant === 'dial'
  // On touch screens the dial picker is the phone's own picker (see below).
  const native = useCoarsePointer() && dial
  const selected = countries.find((country) => country.code === value)
  const [open, setOpen] = useState(false)
  const committedText = (country: Country | undefined) => (country ? (dial ? `+${country.dial}` : country.ar) : '')
  const [query, setQuery] = useState(committedText(selected))
  const [active, setActive] = useState(0)
  const [placement, setPlacement] = useState<'down' | 'up'>('down')
  const rootRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const listId = `${id}-listbox`

  const filtered = useMemo(() => {
    const needle = searchKey(query)
    if (!needle) return countries
    return countries.filter((country) =>
      searchKey(`${country.ar} ${country.en} ${country.code} ${country.dial}`).includes(needle),
    )
  }, [countries, query])

  const activeCountry = filtered[active]
  const displayValue = open ? query : committedText(selected)
  // While searching, preview the highlighted match's flag; otherwise show the
  // committed country (or the globe when nothing is selected yet).
  const flagCountry = open && query.trim() ? activeCountry : selected

  // Click outside closes without selecting.
  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: PointerEvent) => {
      if (rootRef.current?.contains(event.target as Node)) return
      setOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [open])

  // Follow the active option with the scroll container.
  useEffect(() => {
    if (!open) return
    const option = listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`)
    option?.scrollIntoView({ block: 'nearest' })
  }, [open, active])

  const openList = () => {
    const rect = inputRef.current?.getBoundingClientRect()
    const fitsBelow = rect ? window.innerHeight - rect.bottom >= 330 : true
    setPlacement(!fitsBelow && (rect?.top ?? 0) > 330 ? 'up' : 'down')
    const index = countries.findIndex((country) => country.code === value)
    setOpen(true)
    setQuery('')
    setActive(index >= 0 ? index : 0)
  }

  const closeList = () => {
    setOpen(false)
  }

  const select = (country: Country) => {
    onChange(country)
    setOpen(false)
    inputRef.current?.focus()
  }

  const onInput = (event: ChangeEvent<HTMLInputElement>) => {
    setQuery(event.target.value)
    setActive(0)
    if (!open) setOpen(true)
  }

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    const last = Math.max(0, filtered.length - 1)

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault()
        if (!open) openList()
        else setActive((current) => Math.min(current + 1, last))
        break
      case 'ArrowUp':
        event.preventDefault()
        if (!open) openList()
        else setActive((current) => Math.max(current - 1, 0))
        break
      case 'Home':
        if (!open) break
        event.preventDefault()
        setActive(0)
        break
      case 'End':
        if (!open) break
        event.preventDefault()
        setActive(last)
        break
      case 'Enter':
        if (open) {
          event.preventDefault()
          if (activeCountry) select(activeCountry)
        }
        break
      case 'Escape':
        if (open) {
          event.preventDefault()
          closeList()
        }
        break
      case 'Tab':
        if (open) setOpen(false)
        break
      default:
        break
    }
  }

  /*
   * Phones: a transparent native <select> over the `+966` face. A text combobox
   * there focuses an input, so the keyboard (with its number suggestions) opened
   * first and covered the list, and it took a second tap to pick a code. The
   * native picker opens on the first tap, with no keyboard.
   */
  if (native) {
    return (
      <div className={cn('country-select country-select--dial country-select--native', invalid && 'is-invalid')}>
        <span className="ma-input country-select__input country-select__face" dir="ltr" aria-hidden="true">
          {selected ? `+${selected.dial}` : placeholder}
        </span>
        <ChevronDown className="country-select__chevron" aria-hidden="true" />
        <span className="country-select__flag-slot" aria-hidden="true">
          <Globe className="country-select__globe" />
          {selected ? <CountryFlag code={selected.code} /> : null}
        </span>
        <select
          className="country-select__native"
          id={id}
          name={id}
          value={selected ? selected.code : ''}
          required={required}
          aria-label={label}
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          onChange={(event) => {
            const picked = countries.find((country) => country.code === event.target.value)
            if (picked) onChange(picked)
          }}
        >
          {selected ? null : <option value="">{placeholder}</option>}
          {countries.map((country) => (
            <option value={country.code} key={country.code}>
              {country.ar} (+{country.dial})
            </option>
          ))}
        </select>
      </div>
    )
  }

  return (
    <div
      className={cn('country-select', dial && 'country-select--dial', open && 'is-open', placement === 'up' && 'is-up')}
      ref={rootRef}
    >
      <input
        ref={inputRef}
        className="ma-input country-select__input"
        id={id}
        name={id}
        type="text"
        role="combobox"
        autoComplete="off"
        spellCheck={false}
        placeholder={placeholder}
        value={displayValue}
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={open && activeCountry ? `${id}-opt-${activeCountry.code}` : undefined}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        aria-required={required || undefined}
        aria-label={label}
        dir={dial ? 'ltr' : undefined}
        onChange={onInput}
        onKeyDown={onKeyDown}
        onFocus={(event) => event.currentTarget.select()}
        onClick={() => {
          if (!open) openList()
        }}
      />
      <ChevronDown className="country-select__chevron" aria-hidden="true" />
      <span className="country-select__flag-slot" aria-hidden="true">
        <Globe className="country-select__globe" />
        {flagCountry ? <CountryFlag code={flagCountry.code} /> : null}
      </span>

      {open ? (
        <ul
          className="country-select__list"
          id={listId}
          role="listbox"
          aria-label={dial ? 'رموز الدول' : 'قائمة الدول'}
          dir="rtl"
          ref={listRef}
        >
          {filtered.length === 0 ? (
            <li className="country-select__empty" role="presentation">
              لا توجد نتائج مطابقة.
            </li>
          ) : (
            filtered.map((country, index) => (
              <li
                key={country.code}
                id={`${id}-opt-${country.code}`}
                className={cn('country-select__option', index === active && 'is-active')}
                role="option"
                aria-selected={country.code === value}
                data-index={index}
                onPointerDown={(event) => {
                  event.preventDefault()
                  select(country)
                }}
                onMouseEnter={() => setActive(index)}
              >
                <CountryFlag code={country.code} />
                <span className="country-select__code" dir="ltr">
                  {country.code}
                </span>
                <span className="country-select__name">{country.ar}</span>
                <span className="country-select__en" dir="ltr">
                  {dial ? `+${country.dial}` : country.en}
                </span>
                {country.code === value ? <Check className="country-select__check" aria-hidden="true" /> : null}
              </li>
            ))
          )}
        </ul>
      ) : null}
    </div>
  )
}
