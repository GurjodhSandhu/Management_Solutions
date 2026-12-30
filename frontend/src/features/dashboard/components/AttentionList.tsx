import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import type { AttentionItem } from '../types'

function describe(item: AttentionItem): { text: string; to: string; action: string } {
  if (item.type === 'trip') {
    const missing =
      item.missing_driver && item.missing_truck
        ? 'no driver or truck'
        : item.missing_driver
          ? 'no driver'
          : 'no truck'
    return {
      text: `Trip ${item.id} ${item.start} → ${item.end} has ${missing}`,
      to: `/trips/${item.id}`,
      action: 'Assign',
    }
  }
  const name = item.vin ? `Truck …${item.vin.slice(-6)}` : `Truck ${item.id}`
  return { text: `${name} is in repair`, to: '/trucks', action: 'View' }
}

interface AttentionListProps {
  items: AttentionItem[]
  total: number
  loading: boolean
}

export default function AttentionList({ items, total, loading }: AttentionListProps) {
  if (loading) {
    return (
      <div className="flex flex-col gap-4 px-(--card-spacing)">
        <Skeleton className="h-5 w-full" />
        <Skeleton className="h-5 w-5/6" />
        <Skeleton className="h-5 w-2/3" />
        <span className="sr-only">Loading…</span>
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <p role="status" className="px-(--card-spacing) py-4 text-center text-muted-foreground">
        Nothing needs attention right now.
      </p>
    )
  }

  const hidden = total - items.length

  return (
    <div className="px-(--card-spacing)">
      <ul>
        {items.map((item) => {
          const { text, to, action } = describe(item)
          return (
            <li
              key={`${item.type}-${item.id}`}
              className="flex items-center justify-between gap-3 border-b border-border/60 py-2.5 last:border-b-0"
            >
              <span className="min-w-0">{text}</span>
              <Button asChild variant="outline" size="sm" className="shrink-0">
                <Link to={to}>{action}</Link>
              </Button>
            </li>
          )
        })}
      </ul>
      {hidden > 0 && <p className="pt-3 text-xs text-muted-foreground">and {hidden} more.</p>}
    </div>
  )
}