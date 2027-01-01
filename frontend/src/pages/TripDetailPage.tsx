import { ArrowLeft } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router'
import ConfirmDialog from '@/components/ConfirmDialog'
import StatusBadge from '@/components/StatusBadge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { Skeleton } from '@/components/ui/skeleton'
import { useSidePanel } from '@/lib/useSidePanel'
import TripAssignment from '../features/trips/components/TripAssignment'
import TripDetails from '../features/trips/components/TripDetails'
import TripStepper from '../features/trips/components/TripStepper'
import TripUpdateForm from '../features/trips/components/TripUpdateForm'
import { useTrip } from '../features/trips/hooks'
import { useTripActions } from '../features/trips/tripActions'
import type { Trip } from '../features/trips/types'
import { usePageTitle } from '@/lib/usePageTitle'
function BackLink() {
  return (
    <Link
      to="/trips"
      className="mb-3 inline-flex items-center gap-1 rounded-sm text-sm font-medium text-muted-foreground hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
    >
      <ArrowLeft className="size-4" aria-hidden />
      Trips
    </Link>
  )
}

function Message({ title, children }: { title: string; children: string }) {
  return (
    <div>
      <BackLink />
      <h1>{title}</h1>
      <p className="mt-1 text-muted-foreground">{children}</p>
    </div>
  )
}

export default function TripDetailPage() {
    const { id } = useParams()
    const tripId = Number(id)
    usePageTitle(Number.isFinite(tripId) ? `Trip ${tripId}` : 'Trip not found')

    const navigate = useNavigate()

    const { data: trip, isLoading, error } = useTrip(tripId)
    const panel = useSidePanel<Trip>()
    const actions = useTripActions((kind) => {
        if (kind === 'delete') navigate('/trips') // this trip no longer exists
    })

    if (!Number.isFinite(tripId)) {
        return <Message title="Trip not found">That isn't a valid trip number.</Message>
    }

    if (isLoading) {
        return (
        <div aria-busy="true" className="flex flex-col gap-6">
            <Skeleton className="h-8 w-72" />
            <Skeleton className="h-24" />
            <div className="grid gap-6 lg:grid-cols-2">
            <Skeleton className="h-80" />
            <Skeleton className="h-80" />
            </div>
        </div>
        )
    }

    if (error || !trip) {
        return <Message title="Trip not found">{error?.message ?? "We couldn't load this trip."}</Message>
    }

    const ready = trip.driver != null && trip.truck != null

    return (
        <div>
        <BackLink />

        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
            <h1>
                {trip.start} → {trip.end}
            </h1>
            <div className="mt-1 flex items-center gap-2 text-muted-foreground">
                <StatusBadge kind="trip" status={trip.status} />
                <span>Trip {trip.id}</span>
            </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
            {trip.status === 'plan' && (
                <>
                <Button variant="outline" onClick={() => actions.request('cancel', trip)}>
                    Cancel trip
                </Button>
                <Button disabled={!ready} onClick={() => actions.request('start', trip)}>
                    Start trip
                </Button>
                </>
            )}
            {trip.status === 'inpro' && (
                <>
                <Button variant="outline" onClick={() => actions.request('incomplete', trip)}>
                    Mark incomplete
                </Button>
                <Button onClick={() => actions.request('complete', trip)}>Complete trip</Button>
                </>
            )}
        </div>
      </div>

      {trip.status === 'plan' && !ready && (
        <p className="-mt-3 mb-6 text-sm text-muted-foreground">Assign a driver and a truck to start.</p>
      )}

      <Card className="mb-6">
        <CardContent>
          <TripStepper status={trip.status} />
        </CardContent>
      </Card>

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <TripDetails trip={trip} onEdit={panel.openEdit} onDelete={(t) => actions.request('delete', t)} />
        {/* key: a different trip starts the pickers from its own saved values */}
        <TripAssignment key={trip.id} trip={trip} />
      </div>

      <Sheet open={panel.open} onOpenChange={panel.setOpen}>
        <SheetContent className="sm:max-w-md" onCloseAutoFocus={panel.onCloseAutoFocus}>
        {panel.target && (
            <>
              <SheetHeader>
                <SheetTitle>Edit trip {panel.target.id}</SheetTitle>
                <SheetDescription>
                  {panel.target.start} → {panel.target.end}
                </SheetDescription>
              </SheetHeader>
              <TripUpdateForm
                key={`edit-${panel.target.id}-${panel.openCount}`}
                trip={panel.target}
                onDone={panel.close}
                onCancel={panel.close}
              />
            </>
          )}
        </SheetContent>
      </Sheet>

      <ConfirmDialog {...actions.dialogProps} />
    </div>
  )
}