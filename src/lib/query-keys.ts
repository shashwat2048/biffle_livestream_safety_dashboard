export const safetyKeys = {
  summary: ["safety", "summary"] as const,
  rooms: (tally?: string, offset = 0) => ["safety", "rooms", tally ?? "all", offset] as const,
  reports: (filters: Record<string, string | number | boolean | undefined>) =>
    ["safety", "reports", filters] as const,
  report: (id: number) => ["safety", "report", id] as const,
  audit: (limit: number, offset = 0) => ["safety", "audit", limit, offset] as const,
  users: (q: string, offset = 0) => ["safety", "users", q, offset] as const,
  user: (id: number) => ["safety", "user", id] as const,
}

export const safetyInvalidateKeys = [
  safetyKeys.summary,
  ["safety", "rooms"],
  ["safety", "reports"],
  ["safety", "report"],
  ["safety", "audit"],
  ["safety", "users"],
  ["safety", "user"],
] as const
