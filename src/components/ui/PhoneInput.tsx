import { useEffect, useState } from 'react'

// Country calling codes offered in the picker. Israel first (the default).
export const COUNTRY_CODES = [
  { code: '972', flag: '🇮🇱', name: 'ישראל' },
  { code: '1', flag: '🇺🇸', name: 'ארה״ב / קנדה' },
  { code: '44', flag: '🇬🇧', name: 'בריטניה' },
  { code: '33', flag: '🇫🇷', name: 'צרפת' },
  { code: '49', flag: '🇩🇪', name: 'גרמניה' },
  { code: '7', flag: '🇷🇺', name: 'רוסיה' },
  { code: '380', flag: '🇺🇦', name: 'אוקראינה' },
  { code: '251', flag: '🇪🇹', name: 'אתיופיה' },
  { code: '54', flag: '🇦🇷', name: 'ארגנטינה' },
  { code: '55', flag: '🇧🇷', name: 'ברזיל' },
  { code: '27', flag: '🇿🇦', name: 'דרום אפריקה' },
  { code: '61', flag: '🇦🇺', name: 'אוסטרליה' },
  { code: '34', flag: '🇪🇸', name: 'ספרד' },
  { code: '39', flag: '🇮🇹', name: 'איטליה' },
  { code: '31', flag: '🇳🇱', name: 'הולנד' },
  { code: '32', flag: '🇧🇪', name: 'בלגיה' },
  { code: '41', flag: '🇨🇭', name: 'שווייץ' },
  { code: '36', flag: '🇭🇺', name: 'הונגריה' },
  { code: '40', flag: '🇷🇴', name: 'רומניה' },
  { code: '48', flag: '🇵🇱', name: 'פולין' },
  { code: '52', flag: '🇲🇽', name: 'מקסיקו' },
  { code: '971', flag: '🇦🇪', name: 'איחוד האמירויות' },
] as const

export const DEFAULT_COUNTRY = '972'

/** Split a stored number into [country code, national digits]. Local "05…" numbers count as Israeli. */
export function splitPhone(value: string | null | undefined): [string, string] {
  const raw = (value ?? '').trim()
  if (!raw) return [DEFAULT_COUNTRY, '']
  const digits = raw.replace(/\D/g, '')
  if (!raw.startsWith('+') && digits.startsWith('0')) return [DEFAULT_COUNTRY, digits.replace(/^0+/, '')]
  // Longest matching code wins (e.g. 972 before 97… / 7).
  const match = [...COUNTRY_CODES].sort((a, b) => b.code.length - a.code.length).find(c => digits.startsWith(c.code))
  if (match) return [match.code, digits.slice(match.code.length)]
  return [DEFAULT_COUNTRY, digits]
}

/** Join into the stored format, "+972501234567"; empty when no number was typed. */
export function joinPhone(country: string, national: string): string {
  const n = national.replace(/\D/g, '').replace(/^0+/, '')
  return n ? `+${country}${n}` : ''
}

interface Props {
  id: string
  /** Full number, e.g. "+972501234567" (or "" when empty). */
  value: string
  onChange: (value: string) => void
  required?: boolean
  disabled?: boolean
  placeholder?: string
  autoFocus?: boolean
  /** Called when Enter is pressed in the number field. */
  onEnter?: () => void
}

/** Country-code picker (default +972) plus number field. Emits "+<code><digits>". */
export default function PhoneInput({ id, value, onChange, required, disabled, placeholder = '50-000-0000', autoFocus, onEnter }: Props) {
  const [country, setCountry] = useState(() => splitPhone(value)[0])
  const [national, setNational] = useState(() => splitPhone(value)[1])

  // Follow outside changes (e.g. the profile loading the saved number).
  useEffect(() => {
    if (value !== joinPhone(country, national)) {
      const [c, n] = splitPhone(value)
      setCountry(c)
      setNational(n)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value])

  const update = (c: string, n: string) => {
    setCountry(c)
    setNational(n)
    onChange(joinPhone(c, n))
  }

  return (
    <div className="flex gap-2" dir="ltr">
      <select aria-label="קידומת מדינה" value={country} disabled={disabled}
        onChange={e => update(e.target.value, national)}
        className="input !w-auto shrink-0 pr-8">
        {COUNTRY_CODES.map(c => <option key={c.code} value={c.code}>{c.flag} +{c.code}</option>)}
      </select>
      <input id={id} type="tel" inputMode="tel" autoComplete="tel-national" required={required} disabled={disabled}
        autoFocus={autoFocus} placeholder={placeholder} value={national}
        onChange={e => update(country, e.target.value.replace(/[^\d\s-]/g, ''))}
        onKeyDown={e => { if (e.key === 'Enter' && onEnter) { e.preventDefault(); onEnter() } }}
        className="input flex-1 min-w-0" />
    </div>
  )
}
