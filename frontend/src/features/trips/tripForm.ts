import { z } from 'zod'
import { ApiError } from '@/lib/apiClient'
import type { Trip, TripInput, TripPatch } from './types'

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

export const tripFormSchema = z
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

export type TripFormValues = z.infer<typeof tripFormSchema>
export type TripFieldName = keyof TripFormValues

export const FIELD_NAMES: TripFieldName[] = [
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

export const EDITABLE_FIELDS: Record<Trip['status'], TripFieldName[]> = {
  plan: FIELD_NAMES,
  inpro: ['end', 'arrival_time', 'actual_miles', 'cpm', 'pay'],
  com: ['actual_miles', 'cpm', 'pay'],
  can: ['actual_miles', 'cpm', 'pay'],
  inc: ['actual_miles', 'cpm', 'pay'],
}

export const emptyTripValues: TripFormValues = {
  start: '',
  end: '',
  departure_time: '',
  arrival_time: '',
  planned_miles: '',
  actual_miles: '',
  cpm: '',
  pay: '',
}

/* ---------- 3. Conversions ---------- */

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
export function tripToFormValues(trip: Trip): TripFormValues {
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

// Form values -> POST body. Blank optional fields are left out entirely.
export function toTripInput(values: TripFormValues): TripInput {
  return {
    start: values.start,
    end: values.end,
    departure_time: localInputToIso(values.departure_time) ?? undefined,
    arrival_time: localInputToIso(values.arrival_time) ?? undefined,
    planned_miles: values.planned_miles === '' ? undefined : Number(values.planned_miles),
    actual_miles: values.actual_miles === '' ? undefined : Number(values.actual_miles),
    cpm: values.cpm === '' ? undefined : values.cpm,
    pay: values.pay === '' ? undefined : values.pay,
  }
}

// Form values -> PATCH body. Only editable fields are sent.
// Nullable fields (times, pay) send null when cleared, so the old value is removed.
// Non-nullable fields (miles, cpm) are left out when empty, because null would be a 400.
export function toTripPatch(values: TripFormValues, editable: TripFieldName[]): TripPatch {
  const can = (field: TripFieldName) => editable.includes(field)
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

/* ---------- 4. Server errors ---------- */

// Pull the backend's per-field messages out of an error, keyed by form field.
export function fieldErrorsFrom(error: unknown): Partial<Record<TripFieldName, string>> {
  const found: Partial<Record<TripFieldName, string>> = {}
  if (!(error instanceof ApiError)) return found
  for (const name of FIELD_NAMES) {
    const message = error.fieldErrors[name]
    if (message) found[name] = message
  }
  return found
}