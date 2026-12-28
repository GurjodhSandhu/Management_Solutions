import type { Paginated } from '../../lib/types.ts'
import type {Driver, DriverInput, DriverListParams, DriverPatch} from './types.ts'
import { apiClient } from "../../lib/apiClient.ts";

export function getDrivers(params: DriverListParams = {}) {
  const query = new URLSearchParams()
  if (params.status) query.set('driver_status', params.status)
  if (params.page && params.page > 1) query.set('page', String(params.page))
  if (params.pageSize) query.set('page_size', String(params.pageSize))
  const qs = query.toString()
  return apiClient<Paginated<Driver>>(`/api/drivers/${qs ? `?${qs}` : ''}`)
}

export function createDriver(data: DriverInput) {
  return apiClient<Driver>('/api/drivers/', { method: 'POST', body: data })
}

export function updateDriver({ id, data }: { id: number; data: DriverPatch }) {
  return apiClient<Driver>(`/api/drivers/${id}/`, { method: 'PATCH', body: data })
}

export function deleteDriver(id: number) {
  return apiClient<void>(`/api/drivers/${id}/`, { method: 'DELETE' })
}