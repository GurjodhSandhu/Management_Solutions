import { Controller } from 'react-hook-form'
import type { UseFormReturn } from 'react-hook-form'
import FieldError from '@/components/FieldError'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { STATUS_OPTIONS } from '../driverForm'
import type { DriverFormValues } from '../driverForm'

interface DriverFieldsProps {
  form: UseFormReturn<DriverFormValues>
  showStatus?: boolean
}

export default function DriverFields({ form, showStatus = false }: DriverFieldsProps) {
  const {
    register,
    control,
    formState: { errors },
  } = form

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <Label htmlFor="driver_name">Driver name</Label>
        <Input
          id="driver_name"
          autoComplete="off"
          maxLength={255}
          aria-required
          aria-invalid={!!errors.driver_name}
          aria-describedby={errors.driver_name ? 'driver_name-error' : undefined}
          {...register('driver_name')}
        />
        <FieldError id="driver_name-error" message={errors.driver_name?.message} />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="driver_licensenumber">
          License number
          <span className="font-normal text-muted-foreground"> (optional)</span>
        </Label>
        <Input
          id="driver_licensenumber"
          autoComplete="off"
          maxLength={30}
          aria-invalid={!!errors.driver_licensenumber}
          aria-describedby={errors.driver_licensenumber ? 'driver_licensenumber-error' : undefined}
          {...register('driver_licensenumber')}
        />
        <FieldError id="driver_licensenumber-error" message={errors.driver_licensenumber?.message} />
      </div>

      {showStatus && (
        <div className="flex flex-col gap-2">
          <Label htmlFor="driver_status">Status</Label>
          <Controller
            name="driver_status"
            control={control}
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger id="driver_status" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {STATUS_OPTIONS.map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
          <p className="text-xs text-muted-foreground">
            Status is also set automatically while a driver is on a trip.
          </p>
          <FieldError id="driver_status-error" message={errors.driver_status?.message} />
        </div>
      )}
    </div>
  )
}