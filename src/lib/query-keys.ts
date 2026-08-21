export const safetyKeys = {
  summary: ["safety", "summary"] as const,
  rooms: (tally?: string) => ["safety", "rooms", tally ?? "all"] as const,
  reports: (filters: Record<string, string | number | boolean | undefined>) =>
    ["safety", "reports", filters] as const,
  audit: (limit: number, offset = 0) => ["safety", "audit", limit, offset] as const,
  users: (q: string) => ["safety", "users", q] as const,
  user: (id: number) => ["safety", "user", id] as const,
}

export const safetyInvalidateKeys = [
  safetyKeys.summary,
  ["safety", "rooms"],
  ["safety", "reports"],
  ["safety", "audit"],
  ["safety", "users"],
  ["safety", "user"],
] as const
