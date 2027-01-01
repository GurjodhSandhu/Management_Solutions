import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Trip } from '../types'

// A trip's path: Planned -> In progress -> Completed. The real end states are shown
// honestly: a canceled trip never started, and an incomplete one started but didn't finish.
function stepsFor(status: Trip['status']): { labels: string[]; current: number } {
  switch (status) {
    case 'plan':
      return { labels: ['Planned', 'In progress', 'Completed'], current: 0 }
    case 'inpro':
      return { labels: ['Planned', 'In progress', 'Completed'], current: 1 }
    case 'com':
      return { labels: ['Planned', 'In progress', 'Completed'], current: 2 }
    case 'inc':
      return { labels: ['Planned', 'In progress', 'Incomplete'], current: 2 }
    case 'can':
      return { labels: ['Planned', 'Canceled'], current: 1 }
  }
}

// The colored dot for the step the trip is on now, using the same tokens as StatusBadge.
const CURRENT_TONE: Record<Trip['status'], string> = {
  plan: 'bg-status-planned text-status-planned-foreground',
  inpro: 'bg-status-progress text-status-progress-foreground',
  com: 'bg-status-success text-status-success-foreground',
  inc: 'bg-status-warning text-status-warning-foreground',
  can: 'bg-status-muted text-status-muted-foreground',
}

export default function TripStepper({ status }: { status: Trip['status'] }) {
  const { labels, current } = stepsFor(status)

  return (
    <div className="flex flex-col gap-3">
      <ol aria-label="Trip progress" className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-0">
        {labels.map((label, index) => {
          const state = index < current ? 'done' : index === current ? 'current' : 'upcoming'
          const last = index === labels.length - 1
          return (
            <li
              key={label}
              aria-current={state === 'current' ? 'step' : undefined}
              className={cn('flex items-center gap-2', !last && 'sm:flex-1')}
            >
              <span
                className={cn(
                  'flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-bold',
                  state === 'done' && 'bg-primary text-primary-foreground',
                  state === 'current' && CURRENT_TONE[status],
                  state === 'upcoming' && 'bg-muted text-muted-foreground',
                )}
              >
                {state === 'done' ? <Check className="size-4" aria-hidden /> : index + 1}
              </span>
              <span className={cn('text-sm font-bold', state === 'upcoming' && 'text-muted-foreground')}>
                {label}
                {state === 'done' && <span className="sr-only"> (done)</span>}
              </span>
              {!last && (
                <span
                  aria-hidden
                  className={cn('mx-1 hidden h-px flex-1 sm:block', state === 'done' ? 'bg-primary' : 'bg-border')}
                />
              )}
            </li>
          )
        })}
      </ol>
      <p className="text-sm text-muted-foreground">
        A trip in progress can also end as Incomplete. Only planned trips can be canceled.
      </p>
    </div>
  )
}