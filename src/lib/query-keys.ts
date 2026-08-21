export const safetyKeys = {
  summary: ["safety", "summary"] as const,
  rooms: (tally?: string) => ["safety", "rooms", tally ?? "all"] as const,
  reports: (filters: Record<string, string | number | undefined>) =>
    ["safety", "reports", filters] as const,
  audit: (page = 0) => ["safety", "audit", page] as const,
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
