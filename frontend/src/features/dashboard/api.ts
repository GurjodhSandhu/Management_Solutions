import { apiClient } from '../../lib/apiClient.ts'
import type { DashboardSummary } from './types.ts'

export function getDashboard() {
  return apiClient<DashboardSummary>('/api/dashboard/')
}