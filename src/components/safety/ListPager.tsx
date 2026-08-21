import { Button } from "@/components/ui/button"

export function ListPager({
  offset,
  pageSize,
  count,
  total,
  onOffset,
}: {
  offset: number
  pageSize: number
  count: number
  total: number | undefined
  onOffset: (offset: number) => void
}) {
  if (total == null) return null
  const hasPrev = offset > 0
  const hasNext = offset + count < total
  if (!hasPrev && !hasNext) return null
  return (
    <div className="mt-3 flex flex-wrap items-center gap-2">
      <Button
        type="button"
        variant="ghost"
        size="sm"
        disabled={!hasPrev}
        onClick={() => onOffset(Math.max(0, offset - pageSize))}
      >
        Previous
      </Button>
      <span className="text-[11px] text-muted-foreground">
        {offset + 1}–{offset + count} of {total}
      </span>
      <Button type="button" variant="ghost" size="sm" disabled={!hasNext} onClick={() => onOffset(offset + count)}>
        Next
      </Button>
    </div>
  )
}
