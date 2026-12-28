import type { Paginated } from '../../lib/types.ts'
import { apiClient } from "../../lib/apiClient.ts";
import type { Truck, TruckInput, TruckListParams, TruckPatch } from './types.ts'

export function getTrucks(params: TruckListParams = {}) {
  const query = new URLSearchParams()
  if (params.status) query.set('truck_status', params.status)
  if (params.page && params.page > 1) query.set('page', String(params.page))
  if (params.pageSize) query.set('page_size', String(params.pageSize))
  const qs = query.toString()
  return apiClient<Paginated<Truck>>(`/api/trucks/${qs ? `?${qs}` : ''}`)
}

export function createTruck(data: TruckInput) {
  return apiClient<Truck>('/api/trucks/', { method: 'POST', body: data })
}

export function updateTruck({ id, data }: { id: number; data: TruckPatch }) {
  return apiClient<Truck>(`/api/trucks/${id}/`, { method: 'PATCH', body: data })
}

export function deleteTruck(id: number) {
  return apiClient<void>(`/api/trucks/${id}/`, { method: 'DELETE' })
}