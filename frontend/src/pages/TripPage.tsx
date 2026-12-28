import { useState } from 'react'
import { Plus, Search } from 'lucide-react'
import { toast } from 'sonner'
import ConfirmDialog from '@/components/ConfirmDialog'
import FilterTabs from '@/components/FilterTabs'
import PageHeader from '@/components/PageHeader'
import PaginationBar from '@/components/PaginationBar'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { PAGE_SIZE } from '@/lib/pagination'
import { useDebouncedValue } from '@/lib/useDebouncedValue'
import { cn } from '@/lib/utils'
import TripTable from '../features/trips/components/TripTable'
import TripInputForm from '../features/trips/components/TripInputForm'
import TripUpdateForm from '../features/trips/components/TripUpdateForm'
import {
  useTrips,
  useDeleteTrip,
  useStartTrip,
  useCompleteTrip,
  useCancelTrip,
  useIncompleteTrip,
} from '../features/trips/hooks'
import type { Trip, TripStatus } from '../features/trips/types.ts'

const STATUS_TABS = [
  { value: '', label: 'All' },
  { value: 'plan', label: 'Planned' },
  { value: 'inpro', label: 'In progress' },
  { value: 'com', label: 'Completed' },
  { value: 'inc', label: 'Incomplete' },
  { value: 'can', label: 'Canceled' },
]

type ActionKind = 'start' | 'complete' | 'incomplete' | 'cancel' | 'delete'

interface ActionConfig {
  title: string
  describe: (trip: Trip) => string
  confirmLabel: string
  dismissLabel?: string
  destructive: boolean
  success: (trip: Trip) => string
  failure: string
}

const route = (trip: Trip) => `Trip ${trip.id} (${trip.start} → ${trip.end})`

// One entry per action. Adding an action later = adding one entry here.
const ACTIONS: Record<ActionKind, ActionConfig> = {
  start: {
    title: 'Start this trip?',
    describe: (trip) => `${route(trip)} will be marked In progress.`,
    confirmLabel: 'Start trip',
    destructive: false,
    success: (trip) => `Trip ${trip.id} started`,
    failure: 'Could not start trip',
  },
  complete: {
    title: 'Complete this trip?',
    describe: (trip) => `${route(trip)} will be marked Completed. This can't be undone.`,
    confirmLabel: 'Complete trip',
    destructive: false,
    success: (trip) => `Trip ${trip.id} completed`,
    failure: 'Could not complete trip',
  },
  incomplete: {
    title: 'Mark this trip incomplete?',
    describe: (trip) => `${route(trip)} will be marked Incomplete. This can't be undone.`,
    confirmLabel: 'Mark incomplete',
    destructive: true,
    success: (trip) => `Trip ${trip.id} marked incomplete`,
    failure: 'Could not mark trip incomplete',
  },
  cancel: {
    title: 'Cancel this trip?',
    describe: (trip) => `${route(trip)} will be canceled. This can't be undone.`,
    confirmLabel: 'Cancel trip',
    dismissLabel: 'Keep trip',
    destructive: true,
    success: (trip) => `Trip ${trip.id} canceled`,
    failure: 'Could not cancel trip',
  },
  delete: {
    title: 'Delete this trip?',
    describe: (trip) => `${route(trip)} will be permanently removed. This can't be undone.`,
    confirmLabel: 'Delete trip',
    destructive: true,
    success: (trip) => `Trip ${trip.id} deleted`,
    failure: 'Could not delete trip',
  },
}

function TripPage() {
  const [status, setStatus] = useState<TripStatus | ''>('')
  const [searchText, setSearchText] = useState('')
  const [page, setPage] = useState(1)

  // Side panel: which trip it shows (null = adding), whether it's open, and a counter
  // so each opening gets a fresh form. The trip stays set while the panel slides out,
  // so its content doesn't blank during the animation.
  const [panelOpen, setPanelOpen] = useState(false)
  const [panelTrip, setPanelTrip] = useState<Trip | null>(null)
  const [openCount, setOpenCount] = useState(0)

  // Confirmation dialog: `pending` stays set while the dialog fades out so its text
  // doesn't go blank; `confirmOpen` controls visibility.
  const [pending, setPending] = useState<{ kind: ActionKind; trip: Trip } | null>(null)
  const [confirmOpen, setConfirmOpen] = useState(false)

  // The box updates on every keystroke, but the request waits until typing pauses.
  const search = useDebouncedValue(searchText.trim(), 300)

  const { data, isLoading, isPlaceholderData, error } = useTrips({
    status: status || undefined,
    search: search || undefined,
    page,
  })

  const startTrip = useStartTrip()
  const completeTrip = useCompleteTrip()
  const incompleteTrip = useIncompleteTrip()
  const cancelTrip = useCancelTrip()
  const deleteTrip = useDeleteTrip()
  const mutations = {
    start: startTrip,
    complete: completeTrip,
    incomplete: incompleteTrip,
    cancel: cancelTrip,
    delete: deleteTrip,
  }

  const pageCount = data ? Math.ceil(data.count / PAGE_SIZE) : 1
  const activeLabel = STATUS_TABS.find((tab) => tab.value === status)?.label
  const filtering = status !== '' || search !== ''
  const pendingConfig = pending ? ACTIONS[pending.kind] : null

  function handleStatusChange(value: string) {
    setStatus(value as TripStatus | '')
    setPage(1) // page 2 of a smaller result doesn't exist; the server would answer 404
  }

  function handleSearchChange(value: string) {
    setSearchText(value)
    setPage(1)
  }

  function openAdd() {
    setPanelTrip(null)
    setOpenCount((c) => c + 1)
    setPanelOpen(true)
  }

  function openEdit(trip: Trip) {
    setPanelTrip(trip)
    setOpenCount((c) => c + 1)
    setPanelOpen(true)
  }

  function closePanel() {
    setPanelOpen(false)
  }

  function requestAction(kind: ActionKind, trip: Trip) {
    setPending({ kind, trip })
    setConfirmOpen(true)
  }

  function confirmAction() {
    if (!pending) return
    const { kind, trip } = pending
    const config = ACTIONS[kind]

    mutations[kind].mutate(trip.id, {
      onSuccess: () => {
        toast.success(config.success(trip))
        setConfirmOpen(false)
        // A deleted trip, or one that left the active status filter, can empty the last page.
        const leavesList = kind === 'delete' || status !== ''
        if (leavesList && page > 1 && data?.results.length === 1) setPage(page - 1)
      },
      onError: (err) => {
        setConfirmOpen(false)
        toast.error(config.failure, { description: err.message })
      },
    })
  }

  return (
    <div>
      <PageHeader
        title="Trips"
        description={
          data
            ? `${data.count} ${data.count === 1 ? 'trip' : 'trips'}${status ? ` · ${activeLabel}` : ''}`
            : undefined
        }
        action={
          <Button onClick={openAdd}>
            <Plus className="size-4" />
            New trip
          </Button>
        }
      />

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <FilterTabs
          label="Filter trips by status"
          options={STATUS_TABS}
          value={status}
          onChange={handleStatusChange}
        />
        <div className="relative w-full sm:max-w-xs">
          <Search
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            type="search"
            aria-label="Search trips"
            placeholder="Search route, driver or VIN"
            className="pl-9"
            value={searchText}
            onChange={(event) => handleSearchChange(event.target.value)}
          />
        </div>
      </div>

      <Card className={cn('gap-0 py-0 transition-opacity', isPlaceholderData && 'opacity-60')}>
        <TripTable
          trips={data?.results ?? []}
          isLoading={isLoading}
          errorMessage={error?.message ?? null}
          emptyMessage={filtering ? 'No trips match your filters.' : 'No trips yet.'}
          onEdit={openEdit}
          onDelete={(trip) => requestAction('delete', trip)}
          onStart={(trip) => requestAction('start', trip)}
          onComplete={(trip) => requestAction('complete', trip)}
          onIncomplete={(trip) => requestAction('incomplete', trip)}
          onCancel={(trip) => requestAction('cancel', trip)}
        />
        <PaginationBar page={page} pageCount={pageCount} onPageChange={setPage} />
      </Card>

      <Sheet open={panelOpen} onOpenChange={setPanelOpen}>
        <SheetContent className="sm:max-w-lg">
          <SheetHeader>
            <SheetTitle>{panelTrip ? `Edit trip ${panelTrip.id}` : 'New trip'}</SheetTitle>
            <SheetDescription>
              {panelTrip
                ? `${panelTrip.start} → ${panelTrip.end}`
                : 'Enter the route and schedule. You can assign a driver and truck afterward.'}
            </SheetDescription>
          </SheetHeader>
          {panelTrip ? (
            <TripUpdateForm
              key={`edit-${panelTrip.id}-${openCount}`}
              trip={panelTrip}
              onDone={closePanel}
              onCancel={closePanel}
            />
          ) : (
            <TripInputForm key={`new-${openCount}`} onDone={closePanel} onCancel={closePanel} />
          )}
        </SheetContent>
      </Sheet>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title={pendingConfig?.title ?? ''}
        description={pending && pendingConfig ? pendingConfig.describe(pending.trip) : ''}
        confirmLabel={pendingConfig?.confirmLabel}
        cancelLabel={pendingConfig?.dismissLabel}
        destructive={pendingConfig?.destructive}
        pending={pending ? mutations[pending.kind].isPending : false}
        onConfirm={confirmAction}
      />
    </div>
  )
}

export default TripPage