import type { Paginated } from '../../lib/types.ts'
import type {Trip, TripInput, TripPatch} from './types.ts'
import { apiClient } from "../../lib/apiClient.ts";

export function getTrips() {
  return apiClient<Paginated<Trip>>('/api/trips/')
}

export function createTrip(data: TripInput) {
  return apiClient<Trip>('/api/trips/', { method: 'POST', body: data })
}

export function updateTrip({ id, data }: { id: number; data: TripPatch }) {
  return apiClient<Trip>(`/api/trips/${id}/`, { method: 'PATCH', body: data })
}

export function deleteTrip(id: number) {
  return apiClient<void>(`/api/trips/${id}/`, { method: 'DELETE' })
}

export function startTrip(id: number){

  return apiClient<Trip>(`/api/trips/${id}/start/`, { method: 'POST' })
}