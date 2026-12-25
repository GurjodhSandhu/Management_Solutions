import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import FormError from '@/components/FormError'
import { Button } from '@/components/ui/button'
import { SheetClose, SheetFooter } from '@/components/ui/sheet'
import { ApiError } from '../../../lib/apiClient'
import { useUpdateDriver } from '../hooks'
import { driverFormSchema, FIELD_NAMES } from '../driverForm'
import type { DriverFormValues } from '../driverForm'
import type { Driver, DriverPatch } from '../types'
import DriverFields from './DriverFields'

// API driver -> form values. Inputs need strings, and null/undefined become ''.
function driverToFormValues(driver: Driver): DriverFormValues {
  return {
    driver_name: driver.driver_name ?? '',
    driver_licensenumber: driver.driver_licensenumber ?? '',
    driver_status: driver.driver_status ?? 'av',
  }
}

// On PATCH an omitted field means "leave unchanged", so a cleared license is sent as null.
function toDriverPatch(values: DriverFormValues): DriverPatch {
  return {
    driver_name: values.driver_name,
    driver_licensenumber: values.driver_licensenumber || null,
    driver_status: values.driver_status,
  }
}

interface DriverUpdateFormProps {
  driver: Driver
  onDone: () => void
}

// Render with a key in the parent so React rebuilds the form when a different driver is selected.
export default function DriverUpdateForm({ driver, onDone }: DriverUpdateFormProps) {
  const updateDriver = useUpdateDriver()
  const form = useForm<DriverFormValues>({
    resolver: zodResolver(driverFormSchema),
    defaultValues: driverToFormValues(driver),
  })

  function onSubmit(values: DriverFormValues) {
    updateDriver.mutate(
      { id: driver.id, data: toDriverPatch(values) },
      {
        onSuccess: () => {
          toast.success('Driver saved')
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

  const serverError = updateDriver.error
  const fieldErrors = serverError instanceof ApiError ? serverError.fieldErrors : {}
  const hasFieldErrors = FIELD_NAMES.some((name) => fieldErrors[name])

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="flex min-h-0 flex-1 flex-col">
      <div className="flex-1 overflow-y-auto px-4 py-2">
        <DriverFields form={form} showStatus />
      </div>
      {serverError && !hasFieldErrors && (
        <div className="px-4">
          <FormError message={serverError.message} />
        </div>
      )}
      <SheetFooter>
        <Button type="submit" disabled={updateDriver.isPending}>
          {updateDriver.isPending ? 'Saving…' : 'Save changes'}
        </Button>
        <SheetClose asChild>
          <Button type="button" variant="outline" disabled={updateDriver.isPending}>
            Cancel
          </Button>
        </SheetClose>
      </SheetFooter>
    </form>
  )
}