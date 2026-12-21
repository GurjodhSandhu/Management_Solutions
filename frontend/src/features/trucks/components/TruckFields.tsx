import { Controller } from 'react-hook-form'
import type { UseFormReturn } from 'react-hook-form'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { LOCATION_OPTIONS, STATUS_OPTIONS, TEXT_INPUTS } from '../truckForm'
import type { TruckFormValues } from '../truckForm'

interface TruckFieldsProps {
  form: UseFormReturn<TruckFormValues>
  showStatus?: boolean
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null
  return (
    <p id={id} role="alert" className="text-xs text-destructive">
      {message}
    </p>
  )
}

export default function TruckFields({ form, showStatus = false }: TruckFieldsProps) {
  const {
    register,
    control,
    formState: { errors },
  } = form

  return (
    <div className="flex flex-col gap-5">
      {TEXT_INPUTS.map(({ name, label, required, ...inputProps }) => (
        <div key={name} className="flex flex-col gap-2">
          <Label htmlFor={name}>
            {label}
            {!required && <span className="font-normal text-muted-foreground"> (optional)</span>}
          </Label>
          <Input
            id={name}
            autoComplete="off"
            aria-required={required}
            aria-invalid={!!errors[name]}
            aria-describedby={errors[name] ? `${name}-error` : undefined}
            {...inputProps}
            {...register(name)}
          />
          <FieldError id={`${name}-error`} message={errors[name]?.message} />
        </div>
      ))}

      <div className="flex flex-col gap-2">
        <Label htmlFor="truck_location">Location</Label>
        <Controller
          name="truck_location"
          control={control}
          render={({ field }) => (
            <Select value={field.value} onValueChange={field.onChange}>
              <SelectTrigger id="truck_location" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {LOCATION_OPTIONS.map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
        <FieldError id="truck_location-error" message={errors.truck_location?.message} />
      </div>

      {showStatus && (
        <div className="flex flex-col gap-2">
          <Label htmlFor="truck_status">Status</Label>
          <Controller
            name="truck_status"
            control={control}
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger id="truck_status" className="w-full">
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
            Unavailable is set automatically while a truck is on a trip.
          </p>
          <FieldError id="truck_status-error" message={errors.truck_status?.message} />
        </div>
      )}
    </div>
  )
}