import { useQueryClient } from "@tanstack/react-query"
import { safetyInvalidateKeys } from "@/lib/query-keys"

export function useInvalidateSafety() {
  const queryClient = useQueryClient()
  return () =>
    Promise.all(
      safetyInvalidateKeys.map((key) => queryClient.invalidateQueries({ queryKey: key })),
    )
}
