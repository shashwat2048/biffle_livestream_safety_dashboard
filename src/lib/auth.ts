const TOKEN_KEY = "safety_token"
const PHONE_KEY = "safety_phone"

export function getToken(): string | null {
  return sessionStorage.getItem(TOKEN_KEY)
}

export function getPhone(): string | null {
  return sessionStorage.getItem(PHONE_KEY)
}

export function setSession(token: string, phone: string): void {
  sessionStorage.setItem(TOKEN_KEY, token)
  sessionStorage.setItem(PHONE_KEY, phone)
}

export function clearSession(): void {
  sessionStorage.removeItem(TOKEN_KEY)
  sessionStorage.removeItem(PHONE_KEY)
}

export type JwtPayload = {
  uid: number
  exp: number
  iat: number
}

export function readJwt(token: string): JwtPayload | null {
  try {
    const segment = token.split(".")[1]
    if (!segment) return null
    const normalized = segment.replace(/-/g, "+").replace(/_/g, "/")
    const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=")
    return JSON.parse(atob(padded)) as JwtPayload
  } catch {
    return null
  }
}

export function getActorUserId(): number | null {
  const token = getToken()
  if (!token) return null
  return readJwt(token)?.uid ?? null
}

export function maskPhone(phone: string): string {
  const digits = phone.replace(/\D/g, "")
  if (digits.length < 3) return phone
  return `${phone.slice(0, 3)}…${digits.slice(-3)}`
}
