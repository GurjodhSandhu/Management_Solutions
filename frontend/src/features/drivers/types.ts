export type DriverStatus = 'av' | 'ua'

// What the API returns.
export interface Driver {
  id: number
  driver_name: string
  driver_licensenumber?: string | null
  driver_status?: DriverStatus
  truck?: string | null
  truck_id?: number | null
  truck_vin?: string | null
}

export interface DriverListParams {
  status?: DriverStatus
  page?: number
  pageSize?: number
}

// What the client may send when creating a driver. No `id` (server assigns it).
// New drivers start as Available. Truck assignment is not handled here.
export interface DriverInput {
  driver_name: string
  driver_licensenumber?: string
  driver_status?: DriverStatus
}

// Display labels for the codes the backend uses. Mirrors Driver.driverstatus in Django.
export const DRIVER_STATUS_LABELS: Record<DriverStatus, string> = {
  av: 'Available',
  ua: 'Unavailable',
}

export type DriverPatch = {
  [K in keyof DriverInput]?: DriverInput[K] | null
}