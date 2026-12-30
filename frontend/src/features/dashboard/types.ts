import type { Trip } from '../trips/types'

// What GET /api/dashboard/ returns. Mirrors core/services/service_dashboard.py.
export interface AttentionTrip {
  type: 'trip'
  id: number
  start: string
  end: string
  missing_driver: boolean
  missing_truck: boolean
}

export interface AttentionTruck {
  type: 'truck'
  id: number
  vin: string | null
}

export type AttentionItem = AttentionTrip | AttentionTruck

export interface DashboardSummary {
  trips: { active: number; planned: number; planned_needing_assignment: number }
  trucks: { total: number; available: number; in_repair: number }
  drivers: { total: number; available: number }
  // `count` is the real total; `items` is capped by the backend.
  attention: { count: number; items: AttentionItem[] }
  in_progress: Trip[]
}