import { z } from 'zod'
import { DRIVER_STATUS_LABELS } from './types'
import type { DriverStatus } from './types'

// Mirrors core/models/driver.py (name up to 255 characters, license up to 30).
export const driverFormSchema = z.object({
  driver_name: z
    .string()
    .trim()
    .min(1, "Enter the driver's name")
    .max(255, 'Use 255 characters or fewer'),
  driver_licensenumber: z.string().trim().max(30, 'Use 30 characters or fewer'),
  driver_status: z.enum(['av', 'ua']),
})

export type DriverFormValues = z.infer<typeof driverFormSchema>
export type FieldName = keyof DriverFormValues

export const FIELD_NAMES: FieldName[] = ['driver_name', 'driver_licensenumber', 'driver_status']

export const STATUS_OPTIONS = Object.entries(DRIVER_STATUS_LABELS) as [DriverStatus, string][]

export const emptyDriverValues: DriverFormValues = {
  driver_name: '',
  driver_licensenumber: '',
  driver_status: 'av',
}