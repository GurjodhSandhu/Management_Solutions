import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import StatusBadge from '@/components/StatusBadge'
import { useUpdateTrip } from '../hooks'
import {
  EDITABLE_FIELDS,
  FIELD_NAMES,
  fieldErrorsFrom,
  toTripPatch,
  tripFormSchema,
  tripToFormValues,
} from '../tripForm'
import type { TripFieldName, TripFormValues } from '../tripForm'
import { TRIP_STATUS_LABELS } from '../types'
import type { Trip } from '../types'
import TripFields from './TripFields'

interface TripUpdateFormProps {
  trip: Trip
  onDone: () => void // called after a successful save (close the panel)
  onCancel: () => void
}

// Render with a key that includes the trip id and an opening counter in the parent,
// so React rebuilds the form (and its default values) for each opening.
export default function TripUpdateForm({ trip, onDone, onCancel }: TripUpdateFormProps) {
  const updateTrip = useUpdateTrip()
  const editable = EDITABLE_FIELDS[trip.status]
  const hasLockedFields = editable.length < FIELD_NAMES.length

  const form = useForm<TripFormValues>({
    resolver: zodResolver(tripFormSchema),
    defaultValues: tripToFormValues(trip),
  })

  function onSubmit(values: TripFormValues) {
    updateTrip.mutate(
      { id: trip.id, data: toTripPatch(values, editable) },
      {
        onSuccess: () => {
          toast.success('Trip saved', { description: `${trip.start} → ${trip.end}` })
          onDone()
        },
        onError: (error) => {
          for (const [name, message] of Object.entries(fieldErrorsFrom(error))) {
            form.setError(name as TripFieldName, { type: 'server', message })
          }
        },
      },
    )
  }

  const serverError = updateTrip.error
  const hasFieldErrors = Object.keys(fieldErrorsFrom(serverError)).length > 0

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="flex min-h-0 flex-1 flex-col">
      <div className="flex flex-1 flex-col gap-6 overflow-y-auto px-4 pb-4">
        <div className="flex flex-col gap-2 text-sm">
          <div className="flex items-center gap-2">
            <span className="text-muted-foreground">Status</span>
            <StatusBadge kind="trip" status={trip.status} />
          </div>
          {hasLockedFields && (
            <p className="text-muted-foreground">
              Some fields are locked while a trip is {TRIP_STATUS_LABELS[trip.status].toLowerCase()}.
            </p>
          )}
          <p className="text-muted-foreground">
            Driver: {trip.driver_name ?? 'Unassigned'} · Truck: {trip.truck_vin ?? 'Unassigned'}. Change these
            from the trip's page.
          </p>
        </div>

        <TripFields form={form} editable={editable} />
      </div>

      <div className="flex flex-col gap-3 border-t p-4">
        {serverError && !hasFieldErrors && (
          <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {serverError.message}
          </p>
        )}
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onCancel} disabled={updateTrip.isPending}>
            Cancel
          </Button>
          <Button type="submit" disabled={updateTrip.isPending}>
            {updateTrip.isPending ? 'Saving…' : 'Save changes'}
          </Button>
        </div>
      </div>
    </form>
  )
}