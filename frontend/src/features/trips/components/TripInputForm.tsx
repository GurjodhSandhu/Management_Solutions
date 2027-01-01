import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { useCreateTrip } from '../hooks'
import { emptyTripValues, fieldErrorsFrom, toTripInput, tripFormSchema } from '../tripForm'
import type { TripFieldName, TripFormValues } from '../tripForm'
import TripFields from './TripFields'

interface TripInputFormProps {
  onDone: () => void // called after a successful save (close the panel)
  onCancel: () => void
}

// Render with a fresh key each time the panel opens, so the form starts empty.
export default function TripInputForm({ onDone, onCancel }: TripInputFormProps) {
  const createTrip = useCreateTrip()
  const form = useForm<TripFormValues>({
    resolver: zodResolver(tripFormSchema),
    defaultValues: emptyTripValues,
  })

  function onSubmit(values: TripFormValues) {
    createTrip.mutate(toTripInput(values), {
      onSuccess: () => {
        toast.success('Trip created', { description: `${values.start} → ${values.end}` })
        onDone()
      },
      onError: (error) => {
        // The server is the final authority. Put its field messages next to the inputs.
        for (const [name, message] of Object.entries(fieldErrorsFrom(error))) {
          form.setError(name as TripFieldName, { type: 'server', message })
        }
      },
    })
  }

  // A banner only when the error isn't already shown on a field
  // (network down, 403, 429, 500, non-field validation errors...).
  const serverError = createTrip.error
  const hasFieldErrors = Object.keys(fieldErrorsFrom(serverError)).length > 0

  return (
    // noValidate: let our messages show instead of the browser's default popups.
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="flex min-h-0 flex-1 flex-col">
      <div className="flex flex-1 flex-col gap-6 overflow-y-auto px-4 pb-4">
        <TripFields form={form} hidden={['actual_miles']} />
        <p className="text-sm text-muted-foreground">
          Driver and truck are assigned after the trip is created.
        </p>
      </div>

      <div className="flex flex-col gap-3 border-t p-4">
        {serverError && !hasFieldErrors && (
          <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {serverError.message}
          </p>
        )}
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onCancel} disabled={createTrip.isPending}>
            Cancel
          </Button>
          <Button type="submit" disabled={createTrip.isPending}>
            {createTrip.isPending ? 'Saving…' : 'Create trip'}
          </Button>
        </div>
      </div>
    </form>
  )
}