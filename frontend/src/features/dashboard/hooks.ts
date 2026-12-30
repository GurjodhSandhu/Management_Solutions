import { useQuery } from '@tanstack/react-query'
import { getDashboard } from './api'

export function useDashboard() {
  return useQuery({
    queryKey: ['dashboard'],
    queryFn: getDashboard,
    // The mutations on other pages don't know about this page, so it refetches
    // when it mounts and when the window regains focus.
    refetchOnWindowFocus: true,
  })
}