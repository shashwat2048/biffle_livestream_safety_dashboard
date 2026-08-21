export type DialCountry = {
  iso: string
  name: string
  dial: string
}

/** Add more later. Login still sends E.164 via `dial` + national number. */
export const DIAL_COUNTRIES: DialCountry[] = [
  { iso: "IN", name: "India", dial: "+91" },
]

export const DEFAULT_DIAL_ISO = "IN"

export function countryByIso(iso: string): DialCountry {
  return DIAL_COUNTRIES.find((c) => c.iso === iso) ?? DIAL_COUNTRIES[0]
}

export function toE164(iso: string, national: string): string {
  const country = countryByIso(iso)
  const digits = national.replace(/\D/g, "")
  const stripped = digits.startsWith(country.dial.slice(1))
    ? digits.slice(country.dial.length - 1)
    : digits
  return `${country.dial}${stripped}`
}
