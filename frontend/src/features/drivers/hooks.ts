import { keepPreviousData,useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {createDriver, getDrivers, updateDriver, deleteDriver} from './api'

import type { DriverListParams } from './types'
export function useDrivers(params: DriverListParams = {}) {
  return useQuery({
    queryKey: ['drivers', params],
    queryFn: () => getDrivers(params),
    placeholderData: keepPreviousData,
  })
}

export function useCreateDriver() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createDriver,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['drivers'] })
    },
  })
}

export function useUpdateDriver() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: updateDriver,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['drivers'] })
    },
  })
}
export function useDeleteDriver() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: deleteDriver,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['drivers'] })
    },
  })
}