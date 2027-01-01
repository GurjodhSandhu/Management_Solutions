import type { LucideIcon } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'

type StatCardProps = {
  label: string
  value?: number
  note?: string
  icon: LucideIcon
  loading?: boolean
}

export default function StatCard({ label, value, note, icon: Icon, loading = false }: StatCardProps) {
  return (
    <Card>
      <CardContent className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-semibold text-muted-foreground">{label}</p>
          <div className="flex size-9 items-center justify-center rounded-md bg-primary/10 text-primary">
            <Icon className="size-4" aria-hidden />
          </div>
        </div>
        {loading ? (
          <>
            <Skeleton className="h-9 w-16" />
            <Skeleton className="h-3 w-36" />
            <span className="sr-only">Loading…</span>
          </>
        ) : (
          <div>
            <p className="font-heading text-primary text-4xl font-extrabold tracking-tight tabular-nums">{value}</p>
            {note && <p className="mt-1 text-xs text-muted-foreground">{note}</p>}
          </div>
        )}
      </CardContent>
    </Card>
  )
}