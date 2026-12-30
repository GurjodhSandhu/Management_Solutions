import { CalendarClock, Route, Truck, Users } from 'lucide-react'
import PageHeader from '@/components/PageHeader'
import StatCard from '@/features/dashboard/components/StatCard'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle } from '@/components/ui/card'
import AttentionList from '@/features/dashboard/components/AttentionList'
import InProgressTable from '@/features/dashboard/components/InProgressTable'
import { useDashboard } from '@/features/dashboard/hooks'
import { usePageTitle } from '@/lib/usePageTitle'

function DashboardPage() {
  usePageTitle('Dashboard')
  const { data, isLoading, error, refetch, isFetching } = useDashboard()

  if (error && !data) {
    return (
      <div>
        <PageHeader title="Dashboard" description="Your fleet at a glance." />
        <Card>
          <CardHeader>
            <CardTitle>Couldn't load the dashboard</CardTitle>
          </CardHeader>
          <div className="flex flex-col items-start gap-3 px-(--card-spacing)">
            <p role="alert" className="text-destructive">
              {error.message}
            </p>
            <Button variant="outline" onClick={() => refetch()} disabled={isFetching}>
              {isFetching ? 'Trying…' : 'Try again'}
            </Button>
          </div>
        </Card>
      </div>
    )
  }

  const loading = isLoading
  const plannedNote = data
    ? data.trips.planned_needing_assignment > 0
      ? `${data.trips.planned_needing_assignment} still need a driver or truck`
      : 'all have a driver and truck'
    : undefined

  return (
    <div>
      <PageHeader title="Dashboard" description="Your fleet at a glance." />

      <section aria-label="Summary" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Active trips" icon={Route} loading={loading} value={data?.trips.active} note="in progress now" />
        <StatCard
          label="Planned trips"
          icon={CalendarClock}
          loading={loading}
          value={data?.trips.planned}
          note={plannedNote}
        />
        <StatCard
          label="Trucks available"
          icon={Truck}
          loading={loading}
          value={data?.trucks.available}
          note={data ? `of ${data.trucks.total} · ${data.trucks.in_repair} in repair` : undefined}
        />
        <StatCard
          label="Drivers available"
          icon={Users}
          loading={loading}
          value={data?.drivers.available}
          note={data ? `of ${data.drivers.total}` : undefined}
        />
      </section>

      <div className="mt-6 grid gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <Card>
          <CardHeader>
            <CardTitle>Needs attention</CardTitle>
          </CardHeader>
          <AttentionList items={data?.attention.items ?? []} total={data?.attention.count ?? 0} loading={loading} />
        </Card>

        <Card className="gap-0 py-0">
          <CardHeader className="py-(--card-spacing)">
            <CardTitle>In progress</CardTitle>
          </CardHeader>
          <InProgressTable trips={data?.in_progress ?? []} loading={loading} />
        </Card>
      </div>
    </div>
  )
}

export default DashboardPage