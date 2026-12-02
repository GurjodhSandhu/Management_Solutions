import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useCreateTrip } from '../hooks'
import { ApiError } from '../../../lib/apiClient'
import type { TripInput } from '../types'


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
    'pay'
]

const defaultValues: TripFormValues = {
    start: '',
    end: '',
    departure_time: '',
    arrival_time: '',
    planned_miles: '',
    actual_miles: '',
    cpm: '',
    pay: ''
}

/* ---------- 2. Describe the text inputs as data, not copy-pasted JSX ---------- */
// Adding a field later = adding one line here (plus one line in the schema).

interface TextInputConfig {
    name: Exclude<FieldName, 'status'>
    label: string
    maxLength?: number
    required?: boolean
    type?: 'text' | 'datetime-local'
    inputMode?: 'decimal'
}

const TEXT_INPUTS: TextInputConfig[] = [
    { name: 'start', label: 'start', required: true },
    { name: 'end', label: 'end', required: true },

    { name: 'departure_time', label: 'departure_time',type: 'datetime-local' },
    { name: 'arrival_time', label: 'arrival_time' ,type: 'datetime-local' },

    { name: 'planned_miles', label: 'planned_miles', inputMode: 'decimal' },
    { name: 'actual_miles', label: 'actual_miles', inputMode: 'decimal' },
    { name: 'cpm', label: 'cpm', inputMode: 'decimal' },
    { name: 'pay', label: 'pay', inputMode: 'decimal' },

]

function toIso(value: string): string | undefined {
  return value ? new Date(value).toISOString() : undefined
}

/* ---------- 3. Form values -> API payload ---------- */
// Blank optional fields are omitted entirely (undefined is dropped by JSON.stringify),
// instead of being sent as "" and stored as empty strings.

function toTripInput(values: TripFormValues): TripInput {
  return {
    start: values.start,
    end: values.end,
    departure_time: toIso(values.departure_time),
    arrival_time: toIso(values.arrival_time),
    planned_miles: values.planned_miles === '' ? undefined : Number(values.planned_miles),
    actual_miles: values.actual_miles === '' ? undefined : Number(values.actual_miles),
    cpm: values.cpm === '' ? undefined : values.cpm,
    pay: values.pay === '' ? undefined : values.pay,
  }
}

/* ---------- 4. The component ---------- */

function TripInputForm() {
  const createTrip = useCreateTrip()

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<TripFormValues>({
    resolver: zodResolver(tripFormSchema),
    defaultValues,
  })

  function onSubmit(values: TripFormValues) {
    createTrip.mutate(toTripInput(values), {
      onSuccess: () => reset(defaultValues),
      onError: (error) => {
        // The server is the final authority (e.g. rules we can't check in the browser).
        // Put its field messages next to the matching inputs.
        if (!(error instanceof ApiError)) return
        for (const name of FIELD_NAMES) {
          const message = error.fieldErrors[name]
          if (message) setError(name, { type: 'server', message })
        }
      },
    })
  }

  // Show a form-level message only when the error isn't already shown on a field
  // (network down, 403, 429, 500, non-field validation errors...).
  const serverError = createTrip.error
  const fieldErrors = serverError instanceof ApiError ? serverError.fieldErrors : {}
  const hasFieldErrors = FIELD_NAMES.some((name) => fieldErrors[name])

  return (
    // noValidate: let our messages show instead of the browser's default popups.
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      {TEXT_INPUTS.map(({ name, label, required, ...inputProps }) => (
        <div key={name}>
          <label htmlFor={name}>
            {label}
            {!required && ' (optional)'}
          </label>
          <input
            id={name}
            autoComplete="off"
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
      ))}


      <button type="submit" disabled={createTrip.isPending}>
        {createTrip.isPending ? 'Saving…' : 'Create trip'}
      </button>

      {serverError && !hasFieldErrors && <p role="alert">{serverError.message}</p>}
      {createTrip.isSuccess && <p role="status">Trip created.</p>}
    </form>
  )
}

export default TripInputForm