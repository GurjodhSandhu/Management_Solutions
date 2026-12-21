import {createTruck, getTrucks, updateTruck, deleteTruck} from './api'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { TruckListParams } from './types'

export function useTrucks(params: TruckListParams = {}) {
  return useQuery({
    queryKey: ['trucks', params],
    queryFn: () => getTrucks(params),
    placeholderData: keepPreviousData,
  })
}

export function useCreateTruck() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createTruck,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trucks'] })
    },
  })
}

export function useUpdateTruck() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: updateTruck,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trucks'] })
    },
  })
}
export function useDeleteTruck() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: deleteTruck,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trucks'] })
    },
  })
}