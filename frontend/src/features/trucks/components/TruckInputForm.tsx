import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import FormError from '@/components/FormError'
import { Button } from '@/components/ui/button'
import { SheetClose, SheetFooter } from '@/components/ui/sheet'
import { ApiError } from '../../../lib/apiClient'
import { useCreateTruck } from '../hooks'
import { emptyTruckValues, FIELD_NAMES, truckFormSchema } from '../truckForm'
import type { TruckFormValues } from '../truckForm'
import type { TruckInput } from '../types'
import TruckFields from './TruckFields'

// Blank optional fields are omitted (undefined is dropped by JSON.stringify)
// instead of being sent as "" and stored as empty strings.
function toTruckInput(values: TruckFormValues): TruckInput {
  return {
    vin: values.vin,
    brand: values.brand || undefined,
    make: values.make || undefined,
    plate: values.plate || undefined,
    year: values.year === '' ? undefined : Number(values.year),
    mileage: values.mileage === '' ? undefined : Number(values.mileage),
    truck_location: values.truck_location,
  }
}

export default function TruckInputForm({ onDone }: { onDone: () => void }) {
  const createTruck = useCreateTruck()
  const form = useForm<TruckFormValues>({
    resolver: zodResolver(truckFormSchema),
    defaultValues: emptyTruckValues,
  })

  function onSubmit(values: TruckFormValues) {
    createTruck.mutate(toTruckInput(values), {
      onSuccess: () => {
        toast.success('Truck added')
        onDone()
      },
      onError: (error) => {
        // The server is the final authority: put its field messages next to the inputs.
        if (!(error instanceof ApiError)) return
        for (const name of FIELD_NAMES) {
          const message = error.fieldErrors[name]
          if (message) form.setError(name, { type: 'server', message })
        }
      },
    })
  }

  // A form-level message only when the error isn't already shown on a field
  // (network down, 403, 429, 500...).
  const serverError = createTruck.error
  const fieldErrors = serverError instanceof ApiError ? serverError.fieldErrors : {}
  const hasFieldErrors = FIELD_NAMES.some((name) => fieldErrors[name])

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="flex min-h-0 flex-1 flex-col">
      <div className="flex-1 overflow-y-auto px-4 py-2">
        <TruckFields form={form} />
      </div>
      {serverError && !hasFieldErrors && (
        <div className="px-4">
          <FormError message={serverError.message} />
        </div>
      )}
      <SheetFooter>
        <Button type="submit" disabled={createTruck.isPending}>
          {createTruck.isPending ? 'Saving…' : 'Add truck'}
        </Button>
        <SheetClose asChild>
          <Button type="button" variant="outline" disabled={createTruck.isPending}>
            Cancel
          </Button>
        </SheetClose>
      </SheetFooter>
    </form>
  )
}