import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import FormError from '@/components/FormError'
import { Button } from '@/components/ui/button'
import { SheetClose, SheetFooter } from '@/components/ui/sheet'
import { ApiError } from '../../../lib/apiClient'
import { useUpdateTruck } from '../hooks'
import { FIELD_NAMES, truckFormSchema } from '../truckForm'
import type { TruckFormValues } from '../truckForm'
import type { Truck, TruckPatch } from '../types'
import TruckFields from './TruckFields'

// API truck -> form values. Inputs need strings, and null/undefined become ''.
function truckToFormValues(truck: Truck): TruckFormValues {
  return {
    vin: truck.vin ?? '',
    brand: truck.brand ?? '',
    make: truck.make ?? '',
    plate: truck.plate ?? '',
    year: truck.year?.toString() ?? '',
    mileage: truck.mileage?.toString() ?? '',
    truck_location: truck.truck_location ?? 'AT',
    truck_status: truck.truck_status ?? 'AV',
  }
}

// On PATCH an omitted field means "leave unchanged", so a field the user cleared
// must be sent as null (the model allows it) or the old value would stay.
function toTruckPatch(values: TruckFormValues): TruckPatch {
  return {
    vin: values.vin,
    brand: values.brand || null,
    make: values.make || null,
    plate: values.plate || null,
    year: values.year === '' ? null : Number(values.year),
    mileage: values.mileage === '' ? null : Number(values.mileage),
    truck_location: values.truck_location,
    truck_status: values.truck_status,
  }
}

interface TruckUpdateFormProps {
  truck: Truck
  onDone: () => void
}

// Render with a key in the parent so React rebuilds the form (and its default values)
// when a different truck is selected.
export default function TruckUpdateForm({ truck, onDone }: TruckUpdateFormProps) {
  const updateTruck = useUpdateTruck()
  const form = useForm<TruckFormValues>({
    resolver: zodResolver(truckFormSchema),
    defaultValues: truckToFormValues(truck),
  })

  function onSubmit(values: TruckFormValues) {
    updateTruck.mutate(
      { id: truck.id, data: toTruckPatch(values) },
      {
        onSuccess: () => {
          toast.success('Truck saved')
          onDone()
        },
        onError: (error) => {
          if (!(error instanceof ApiError)) return
          for (const name of FIELD_NAMES) {
            const message = error.fieldErrors[name]
            if (message) form.setError(name, { type: 'server', message })
          }
        },
      },
    )
  }

  const serverError = updateTruck.error
  const fieldErrors = serverError instanceof ApiError ? serverError.fieldErrors : {}
  const hasFieldErrors = FIELD_NAMES.some((name) => fieldErrors[name])

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="flex min-h-0 flex-1 flex-col">
      <div className="flex-1 overflow-y-auto px-4 py-2">
        <TruckFields form={form} showStatus />
      </div>
      {serverError && !hasFieldErrors && (
        <div className="px-4">
          <FormError message={serverError.message} />
        </div>
      )}
      <SheetFooter>
        <Button type="submit" disabled={updateTruck.isPending}>
          {updateTruck.isPending ? 'Saving…' : 'Save changes'}
        </Button>
        <SheetClose asChild>
          <Button type="button" variant="outline" disabled={updateTruck.isPending}>
            Cancel
          </Button>
        </SheetClose>
      </SheetFooter>
    </form>
  )
}