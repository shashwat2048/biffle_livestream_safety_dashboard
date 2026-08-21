import { useQuery } from "@tanstack/react-query"
import { ApiError } from "@/api/client"
import { getSummary } from "@/api/safety"
import { safetyKeys } from "@/lib/query-keys"

export function useSummary(enabled = true) {
  const query = useQuery({
    queryKey: safetyKeys.summary,
    queryFn: getSummary,
    enabled,
    refetchInterval: 15_000,
    retry: (failureCount, error) => {
      if (error instanceof ApiError && (error.status === 401 || error.status === 403)) {
        return false
      }
      return failureCount < 2
    },
  })

  const staffError =
    query.error instanceof ApiError && query.error.error_code === "live_staff_required"
      ? query.error
      : null
  const unauthorized =
    query.error instanceof ApiError && query.error.status === 401 ? query.error : null

  return { ...query, staffError, unauthorized }
}
