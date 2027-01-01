import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  createTrip,
  getTrips,
  updateTrip,
  deleteTrip,
  startTrip,
  cancelTrip,
  completeTrip,
  incompleteTrip,
  assignDriver,
  assignTruck,
  getTrip
} from './api'
import type { TripListParams } from './types'

export function useTrips(params: TripListParams = {}) {
  return useQuery({
    queryKey: ['trips', params],
    queryFn: () => getTrips(params),
    placeholderData: keepPreviousData,
  })
}
export function useCreateTrip() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createTrip,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trips'] })
    },
  })
}

export function useUpdateTrip() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: updateTrip,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trips'] })
    },
  })
}

export function useDeleteTrip() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: deleteTrip,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trips'] })
    },
  })
}

export function useStartTrip() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: startTrip,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trips'] })
      queryClient.invalidateQueries({ queryKey: ['drivers'] })
      queryClient.invalidateQueries({ queryKey: ['trucks'] })
    },
  })
}

export function useCompleteTrip() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: completeTrip,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trips'] })
      queryClient.invalidateQueries({ queryKey: ['drivers'] })
      queryClient.invalidateQueries({ queryKey: ['trucks'] })
    },
  })
}

export function useIncompleteTrip() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: incompleteTrip,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trips'] })
      queryClient.invalidateQueries({ queryKey: ['drivers'] })
      queryClient.invalidateQueries({ queryKey: ['trucks'] })
    },
  })
}

export function useCancelTrip() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: cancelTrip,
    onSuccess: () => {
      // Cancel only works on planned trips, so the backend doesn't touch the
      // truck or driver. Only the trip list changes.
      queryClient.invalidateQueries({ queryKey: ['trips'] })
    },
  })
}

export function useAssignDriver() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: assignDriver,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trips'] })
    },
  })
}

export function useAssignTruck() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: assignTruck,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trips'] })
    },
  })

}

export function useTrip(id: number) {
  return useQuery({
    // Starts with 'trips', so every existing mutation's invalidateQueries(['trips'])
    // refreshes this page too, with no changes to those hooks.
    queryKey: ['trips', 'detail', id],
    queryFn: () => getTrip(id),
    enabled: Number.isFinite(id),
  })
}