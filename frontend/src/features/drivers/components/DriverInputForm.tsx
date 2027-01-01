import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import FormError from '@/components/FormError'
import { Button } from '@/components/ui/button'
import { SheetClose, SheetFooter } from '@/components/ui/sheet'
import { ApiError } from '../../../lib/apiClient'
import { useCreateDriver } from '../hooks'
import { driverFormSchema, emptyDriverValues, FIELD_NAMES } from '../driverForm'
import type { DriverFormValues } from '../driverForm'
import type { DriverInput } from '../types'
import DriverFields from './DriverFields'

// A blank license is omitted (undefined is dropped by JSON.stringify) instead of sent as "".
// Status is omitted too: the server starts new drivers as Available.
function toDriverInput(values: DriverFormValues): DriverInput {
  return {
    driver_name: values.driver_name,
    driver_licensenumber: values.driver_licensenumber || undefined,
  }
}

export default function DriverInputForm({ onDone }: { onDone: () => void }) {
  const createDriver = useCreateDriver()
  const form = useForm<DriverFormValues>({
    resolver: zodResolver(driverFormSchema),
    defaultValues: emptyDriverValues,
  })

  function onSubmit(values: DriverFormValues) {
    createDriver.mutate(toDriverInput(values), {
      onSuccess: () => {
        toast.success('Driver added')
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

  // A form-level message only when the error isn't already shown on a field.
  const serverError = createDriver.error
  const fieldErrors = serverError instanceof ApiError ? serverError.fieldErrors : {}
  const hasFieldErrors = FIELD_NAMES.some((name) => fieldErrors[name])

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="flex min-h-0 flex-1 flex-col">
      <div className="flex-1 overflow-y-auto px-4 py-2">
        <DriverFields form={form} />
      </div>
      {serverError && !hasFieldErrors && (
        <div className="px-4">
          <FormError message={serverError.message} />
        </div>
      )}
      <SheetFooter>
        <Button type="submit" disabled={createDriver.isPending}>
          {createDriver.isPending ? 'Saving…' : 'Add driver'}
        </Button>
        <SheetClose asChild>
          <Button type="button" variant="outline" disabled={createDriver.isPending}>
            Cancel
          </Button>
        </SheetClose>
      </SheetFooter>
    </form>
  )
}