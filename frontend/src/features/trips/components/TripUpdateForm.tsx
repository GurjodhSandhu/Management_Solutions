import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useUpdateTrip } from '../hooks'
import { ApiError } from '../../../lib/apiClient'
import { TRIP_STATUS_LABELS } from '../types'
import type { Trip, TripPatch, status } from '../types'

/* ---------- 1. Validation rules (mirror core/models/trip.py) ---------- */

const requiredText = (label: string, max: number) =>
  z.string().trim().min(1, `${label} is required`).max(max, `Use ${max} characters or fewer`)

const optionalDecimal = (label: string, maxDecimals: number) =>
  z
    .string()
    .trim()
    .refine(
      (v) => v === '' || new RegExp(`^\\d+(\\.\\d{1,${maxDecimals}})?$`).test(v),
      `${label} must be a number with up to ${maxDecimals} decimal places`,
    )

const tripFormSchema = z
  .object({
    start: requiredText('Start', 255),
    end: requiredText('End', 255),
    departure_time: z.string(),
    arrival_time: z.string(),
    planned_miles: optionalDecimal('Planned miles', 2),
    actual_miles: optionalDecimal('Actual miles', 2),
    cpm: optionalDecimal('Cost per mile', 4),
    pay: optionalDecimal('Pay', 2),
  })
  .refine(
    (v) =>
      !v.departure_time ||
      !v.arrival_time ||
      new Date(v.arrival_time) >= new Date(v.departure_time),
    { message: 'Arrival cannot be before departure', path: ['arrival_time'] },
  )

type TripFormValues = z.infer<typeof tripFormSchema>
type FieldName = keyof TripFormValues

const FIELD_NAMES: FieldName[] = [
  'start',
  'end',
  'departure_time',
  'arrival_time',
  'planned_miles',
  'actual_miles',
  'cpm',
  'pay',
]

/* ---------- 2. Which fields the backend lets you edit, by status ---------- */
// Mirrors ALLOWED_TRIP_UPDATE_FIELDS_PLANNED / _INPROGRESS / _OTHER in service_trip.py.
// The backend silently ignores everything else, so the form locks those fields.

const EDITABLE_FIELDS: Record<status, FieldName[]> = {
  plan: FIELD_NAMES,
  inpro: ['end', 'arrival_time', 'actual_miles', 'cpm', 'pay'],
  com: ['actual_miles', 'cpm', 'pay'],
  can: ['actual_miles', 'cpm', 'pay'],
  inc: ['actual_miles', 'cpm', 'pay'],
}

/* ---------- 3. Text inputs described as data ---------- */

interface TextInputConfig {
  name: FieldName
  label: string
  maxLength?: number
  required?: boolean
  type?: 'text' | 'datetime-local'
  inputMode?: 'decimal'
}

const TEXT_INPUTS: TextInputConfig[] = [
  { name: 'start', label: 'Start', maxLength: 255, required: true },
  { name: 'end', label: 'End', maxLength: 255, required: true },
  { name: 'departure_time', label: 'Departure time', type: 'datetime-local' },
  { name: 'arrival_time', label: 'Arrival time', type: 'datetime-local' },
  { name: 'planned_miles', label: 'Planned miles', inputMode: 'decimal' },
  { name: 'actual_miles', label: 'Actual miles', inputMode: 'decimal' },
  { name: 'cpm', label: 'Cost per mile', inputMode: 'decimal' },
  { name: 'pay', label: 'Pay', inputMode: 'decimal' },
]

/* ---------- 4. Conversions ---------- */

// '2026-11-22T18:00:00Z' -> '2026-11-22T10:00' (local time, what datetime-local expects)
function isoToLocalInput(value: string | null): string {
  if (!value) return ''
  const d = new Date(value)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

// '2026-11-22T10:00' (local) -> '2026-11-22T18:00:00.000Z' (UTC), or null when empty
function localInputToIso(value: string): string | null {
  return value ? new Date(value).toISOString() : null
}

// API trip -> form values. Inputs need strings, and null becomes ''.
function tripToFormValues(trip: Trip): TripFormValues {
  return {
    start: trip.start,
    end: trip.end,
    departure_time: isoToLocalInput(trip.departure_time),
    arrival_time: isoToLocalInput(trip.arrival_time),
    planned_miles: String(trip.planned_miles),
    actual_miles: String(trip.actual_miles),
    cpm: trip.cpm,
    pay: trip.pay ?? '',
  }
}

// Form values -> PATCH body. Only editable fields are sent.
// Nullable fields (times, pay) send null when cleared, so the old value is removed.
// Non-nullable fields (miles, cpm) are left out when empty, because null would be a 400.
function toTripPatch(values: TripFormValues, editable: FieldName[]): TripPatch {
  const can = (field: FieldName) => editable.includes(field)
  const patch: TripPatch = {}

  if (can('start')) patch.start = values.start
  if (can('end')) patch.end = values.end
  if (can('departure_time')) patch.departure_time = localInputToIso(values.departure_time)
  if (can('arrival_time')) patch.arrival_time = localInputToIso(values.arrival_time)
  if (can('planned_miles') && values.planned_miles !== '') {
    patch.planned_miles = Number(values.planned_miles)
  }
  if (can('actual_miles') && values.actual_miles !== '') {
    patch.actual_miles = Number(values.actual_miles)
  }
  if (can('cpm') && values.cpm !== '') patch.cpm = values.cpm
  if (can('pay')) patch.pay = values.pay === '' ? null : values.pay

  return patch
}

/* ---------- 5. The component ---------- */

interface TripUpdateFormProps {
  trip: Trip
  onDone: () => void // called after a successful save (close the form, etc.)
  onCancel?: () => void
}

// Render with key={trip.id} in the parent so React rebuilds the form
// (and its default values) when a different trip is selected.
function TripUpdateForm({ trip, onDone, onCancel }: TripUpdateFormProps) {
  const updateTrip = useUpdateTrip()
  const editable = EDITABLE_FIELDS[trip.status]
  const hasLockedFields = editable.length < FIELD_NAMES.length

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<TripFormValues>({
    resolver: zodResolver(tripFormSchema),
    defaultValues: tripToFormValues(trip),
  })

  function onSubmit(values: TripFormValues) {
    updateTrip.mutate(
      { id: trip.id, data: toTripPatch(values, editable) },
      {
        onSuccess: onDone,
        onError: (error) => {
          // The server is the final authority. Put its field messages next to the inputs.
          if (!(error instanceof ApiError)) return
          for (const name of FIELD_NAMES) {
            const message = error.fieldErrors[name]
            if (message) setError(name, { type: 'server', message })
          }
        },
      },
    )
  }

  // Form-level message only when the error isn't already shown on a field
  // (network down, 403, 429, 500, non-field validation errors...).
  const serverError = updateTrip.error
  const fieldErrors = serverError instanceof ApiError ? serverError.fieldErrors : {}
  const hasFieldErrors = FIELD_NAMES.some((name) => fieldErrors[name])

  return (
    // noValidate: let our messages show instead of the browser's default popups.
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <p>Status: {TRIP_STATUS_LABELS[trip.status]}</p>
      {hasLockedFields && (
        <p>Some fields are locked while a trip is {TRIP_STATUS_LABELS[trip.status].toLowerCase()}.</p>
      )}

      {TEXT_INPUTS.map(({ name, label, required, ...inputProps }) => {
        const locked = !editable.includes(name)
        return (
          <div key={name}>
            <label htmlFor={name}>
              {label}
              {!required && ' (optional)'}
              {locked && ' (locked)'}
            </label>
            <input
              id={name}
              autoComplete="off"
              readOnly={locked}
              aria-readonly={locked || undefined}
              aria-required={required}
              aria-invalid={errors[name] ? true : undefined}
              aria-describedby={errors[name] ? `${name}-error` : undefined}
              {...inputProps}
              {...register(name)}
            />
            {errors[name] && (
              <p id={`${name}-error`} role="alert">
                {errors[name]?.message}
              </p>
            )}
          </div>
        )
      })}

      <button type="submit" disabled={updateTrip.isPending}>
        {updateTrip.isPending ? 'Saving…' : 'Save changes'}
      </button>
      {onCancel && (
        <button type="button" onClick={onCancel} disabled={updateTrip.isPending}>
          Cancel
        </button>
      )}

      {serverError && !hasFieldErrors && <p role="alert">{serverError.message}</p>}
    </form>
  )
}

export default TripUpdateForm
