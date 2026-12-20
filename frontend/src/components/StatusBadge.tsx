import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const statusBadgeVariants = cva(
  'inline-flex items-center rounded-full px-3 py-1 text-xs font-bold whitespace-nowrap',
  {
    variants: {
      tone: {
        planned: 'bg-status-planned text-status-planned-foreground',
        progress: 'bg-status-progress text-status-progress-foreground',
        success: 'bg-status-success text-status-success-foreground',
        warning: 'bg-status-warning text-status-warning-foreground',
        danger: 'bg-status-danger text-status-danger-foreground',
        muted: 'bg-status-muted text-status-muted-foreground',
      },
    },
    defaultVariants: { tone: 'muted' },
  },
)

type Tone = NonNullable<VariantProps<typeof statusBadgeVariants>['tone']>
type Entry = { tone: Tone; label: string }

// Backend code -> how it looks. Edit this when a status should look different.
const STATUSES = {
  trip: {
    plan: { tone: 'planned', label: 'Planned' },
    inpro: { tone: 'progress', label: 'In progress' },
    com: { tone: 'success', label: 'Completed' },
    inc: { tone: 'warning', label: 'Incomplete' },
    can: { tone: 'muted', label: 'Canceled' },
  },
  truck: {
    AV: { tone: 'success', label: 'Available' },
    UNAV: { tone: 'progress', label: 'Unavailable' },
    IR: { tone: 'warning', label: 'In repair' },
    OOS: { tone: 'danger', label: 'Out of service' },
  },
  driver: {
    av: { tone: 'success', label: 'Available' },
    ua: { tone: 'progress', label: 'Unavailable' },
  },
} satisfies Record<string, Record<string, Entry>>

type StatusBadgeProps = {
  kind: keyof typeof STATUSES
  status?: string | null
  className?: string
}

export default function StatusBadge({ kind, status, className }: StatusBadgeProps) {
  const table: Record<string, Entry> = STATUSES[kind]
  const entry = status ? table[status] : undefined

  return (
    <span className={cn(statusBadgeVariants({ tone: entry?.tone ?? 'muted' }), className)}>
      {entry?.label ?? status ?? '-'}
    </span>
  )
}