import type { UseFormReturn } from 'react-hook-form'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'
import { FIELD_NAMES } from '../tripForm'
import type { TripFieldName, TripFormValues } from '../tripForm'

interface FieldConfig {
  name: TripFieldName
  label: string
  required?: boolean
  type?: 'text' | 'datetime-local'
  inputMode?: 'decimal'
  maxLength?: number
}

const GROUPS: { title: string; columns: 1 | 2; fields: FieldConfig[] }[] = [
  {
    title: 'Route',
    columns: 1,
    fields: [
      { name: 'start', label: 'Start', required: true, maxLength: 255 },
      { name: 'end', label: 'End', required: true, maxLength: 255 },
    ],
  },
  {
    title: 'Schedule',
    columns: 2,
    fields: [
      { name: 'departure_time', label: 'Departure', type: 'datetime-local' },
      { name: 'arrival_time', label: 'Arrival', type: 'datetime-local' },
    ],
  },
  {
    title: 'Miles and money',
    columns: 2,
    fields: [
      { name: 'planned_miles', label: 'Planned miles', inputMode: 'decimal' },
      { name: 'actual_miles', label: 'Actual miles', inputMode: 'decimal' },
      { name: 'cpm', label: 'Cost per mile', inputMode: 'decimal' },
      { name: 'pay', label: 'Pay (CAD)', inputMode: 'decimal' },
    ],
  },
]

interface TripFieldsProps {
  form: UseFormReturn<TripFormValues>
  /** Fields the user may change. Anything else is shown but locked. Default: all. */
  editable?: TripFieldName[]
  /** Fields not shown at all (the New trip panel hides Actual miles). */
  hidden?: TripFieldName[]
}

export default function TripFields({ form, editable = FIELD_NAMES, hidden = [] }: TripFieldsProps) {
  const {
    register,
    formState: { errors },
  } = form

  return (
    <>
      {GROUPS.map((group) => {
        const fields = group.fields.filter((f) => !hidden.includes(f.name))
        if (fields.length === 0) return null
        return (
          <fieldset key={group.title} className="flex flex-col gap-3">
            <legend className="mb-1 text-xs font-bold tracking-wide text-muted-foreground uppercase">
              {group.title}
            </legend>
            <div className={cn('grid gap-3', group.columns === 2 && 'sm:grid-cols-2')}>
              {fields.map(({ name, label, required, ...inputProps }) => {
                const id = `trip-${name}`
                const locked = !editable.includes(name)
                const message = errors[name]?.message
                return (
                  <div key={name} className="flex flex-col gap-1.5">
                    <Label htmlFor={id}>
                      {label}
                      {!required && <span className="font-normal text-muted-foreground"> (optional)</span>}
                      {locked && <span className="font-normal text-muted-foreground"> · locked</span>}
                    </Label>
                    <Input
                      id={id}
                      autoComplete="off"
                      readOnly={locked}
                      aria-readonly={locked || undefined}
                      aria-required={required || undefined}
                      aria-invalid={message ? true : undefined}
                      aria-describedby={message ? `${id}-error` : undefined}
                      className={cn(locked && 'bg-muted text-muted-foreground')}
                      {...inputProps}
                      {...register(name)}
                    />
                    {message && (
                      <p id={`${id}-error`} role="alert" className="text-sm text-destructive">
                        {message}
                      </p>
                    )}
                  </div>
                )
              })}
            </div>
          </fieldset>
        )
      })}
    </>
  )
}