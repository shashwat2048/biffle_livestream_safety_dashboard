import type { ApiEnvelope } from "@/api/types"
import { clearSession } from "@/lib/auth"

const BASE = import.meta.env.VITE_API_BASE_URL.replace(/\/$/, "")

export class ApiError extends Error {
  readonly status: number
  readonly error_code: string
  readonly error_message: string

  constructor(status: number, error_code: string, error_message: string) {
    super(error_message)
    this.name = "ApiError"
    this.status = status
    this.error_code = error_code
    this.error_message = error_message
  }
}

type RequestOptions = {
  method?: string
  body?: unknown
  token?: string | null
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  }
  if (options.token) {
    headers.Authorization = `Bearer ${options.token}`
  }

  const response = await fetch(`${BASE}${path}`, {
    method: options.method ?? "GET",
    headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
  })

  let payload: ApiEnvelope<T> | null = null
  try {
    payload = (await response.json()) as ApiEnvelope<T>
  } catch {
    payload = null
  }

  if (response.status === 401) {
    clearSession()
  }

  if (!payload) {
    throw new ApiError(response.status, "http_error", `Request failed (${response.status})`)
  }

  if (!payload.success || !response.ok) {
    const failure = payload as { error_code?: string; error_message?: string }
    throw new ApiError(
      response.status,
      failure.error_code ?? "http_error",
      failure.error_message ?? `Request failed (${response.status})`,
    )
  }

  return payload.data
}
