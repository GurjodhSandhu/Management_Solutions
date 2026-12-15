import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {createTrip, getTrips, updateTrip, deleteTrip, startTrip} from './api'

export function useTrips() {
  return useQuery({
    queryKey: ['trips'],
    queryFn: getTrips,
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
    }

  })

}