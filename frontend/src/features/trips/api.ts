import type { Paginated } from '../../lib/types.ts'
import type { Trip, TripInput, TripListParams, TripPatch } from './types.ts'
import { apiClient } from "../../lib/apiClient.ts";

export function getTrips(params: TripListParams = {}) {
  const query = new URLSearchParams({ ordering: '-id' }) // newest first
  if (params.status) query.set('status', params.status)
  if (params.search) query.set('search', params.search)
  if (params.page && params.page > 1) query.set('page', String(params.page))
  return apiClient<Paginated<Trip>>(`/api/trips/?${query.toString()}`)
}

export function getTrip(id: number) {
  return apiClient<Trip>(`/api/trips/${id}/`)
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

export function cancelTrip(id: number){

  return apiClient<Trip>(`/api/trips/${id}/cancel/`, { method: 'POST' })
}

export function completeTrip(id: number) {
  return apiClient<Trip>(`/api/trips/${id}/complete/`, { method: 'POST' })
}

export function incompleteTrip(id: number) {
  return apiClient<Trip>(`/api/trips/${id}/incomplete/`, { method: 'POST' })
}

export function assignDriver({ id, driver }: { id: number; driver: number }) {
  return apiClient<Trip>(`/api/trips/${id}/assign_driver/`, {
    method: 'POST',
    body: { driver },
  })
}

export function assignTruck({ id, truck }: { id: number; truck: number }) {
  return apiClient<Trip>(`/api/trips/${id}/assign_truck/`, {
    method: 'POST',
    body: { truck },
  })
}