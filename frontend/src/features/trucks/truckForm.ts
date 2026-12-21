import { z } from 'zod'
import { TRUCK_LOCATION_LABELS } from './types'
import type { TruckLocation, TruckStatus } from './types'

// Mirrors core/models/truck.py. Inputs give strings, so numbers are strings here
// and are converted once, right before sending.
const optionalText = (max: number) =>
  z.string().trim().max(max, `Use ${max} characters or fewer`)

const optionalInteger = (label: string, min: number, max: number) =>
  z
    .string()
    .trim()
    .refine(
      (v) => v === '' || (/^\d+$/.test(v) && Number(v) >= min && Number(v) <= max),
      `${label} must be a whole number from ${min} to ${max}`,
    )

export const truckFormSchema = z.object({
  vin: z.string().trim().length(17, 'VIN must be exactly 17 characters'),
  brand: optionalText(20),
  make: optionalText(20),
  plate: optionalText(10),
  year: optionalInteger('Year', 1900, 2100),
  mileage: optionalInteger('Mileage', 0, 2147483647),
  truck_location: z.enum(['IT', 'AT', 'AD', 'OR']),
  truck_status: z.enum(['AV', 'UNAV', 'IR', 'OOS']),
})

export type TruckFormValues = z.infer<typeof truckFormSchema>
export type FieldName = keyof TruckFormValues

export const FIELD_NAMES: FieldName[] = [
  'vin', 'brand', 'make', 'plate', 'year', 'mileage', 'truck_location', 'truck_status',
]

export interface TextInputConfig {
  name: 'vin' | 'brand' | 'make' | 'plate' | 'year' | 'mileage'
  label: string
  maxLength: number
  required?: boolean
  inputMode?: 'numeric'
}

export const TEXT_INPUTS: TextInputConfig[] = [
  { name: 'vin', label: 'VIN', maxLength: 17, required: true },
  { name: 'brand', label: 'Brand', maxLength: 20 },
  { name: 'make', label: 'Make', maxLength: 20 },
  { name: 'plate', label: 'Plate', maxLength: 10 },
  { name: 'year', label: 'Year', maxLength: 4, inputMode: 'numeric' },
  { name: 'mileage', label: 'Mileage', maxLength: 10, inputMode: 'numeric' },
]

export const LOCATION_OPTIONS = Object.entries(TRUCK_LOCATION_LABELS) as [TruckLocation, string][]

export const STATUS_OPTIONS: [TruckStatus, string][] = [
  ['AV', 'Available'],
  ['UNAV', 'Unavailable'],
  ['IR', 'In repair'],
  ['OOS', 'Out of service'],
]

export const emptyTruckValues: TruckFormValues = {
  vin: '', brand: '', make: '', plate: '', year: '', mileage: '',
  truck_location: 'AT', // matches the model default: new trucks start at the depot
  truck_status: 'AV',
}