export type status = 'inpro' | 'plan' | 'com' | 'can' | 'inc'

// What the API returns.
export interface Trip {
    id: number
    start: string
    end: string
    arrival_time : string | null
    departure_time : string | null
    driver : number | null
    driver_name : string | null
    truck : number | null
    truck_vin : string | null
    planned_miles : number
    actual_miles : number
    cpm: string //api sends decimal which is accepted as a string
    pay: string | null
    status : status
}

// What the client is allowed to send when creating a trip.
export interface TripInput {
    start: string
    end: string
    arrival_time ?: string | null
    departure_time ?: string | null
    planned_miles ?: number
    actual_miles ?: number
    cpm?: number | string
    pay?: number | string | null
}

// Display labels for the codes the backend uses. Mirrors Trip.TripStatus in Django.
export const TRIP_STATUS_LABELS: Record<status, string> = {
  plan: 'Planned',
  inpro: 'In progress',
  com: 'Completed',
  can: 'Canceled',
  inc: 'Incomplete',
}

// What the client may send when editing. The backend ignores fields
// that aren't editable for the trip's current status.
export type TripPatch = Partial<TripInput>

export type TripStatus = status

export interface TripListParams {
  status?: TripStatus
  search?: string
  page?: number
}