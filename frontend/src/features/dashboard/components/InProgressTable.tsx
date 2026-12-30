import { Link } from 'react-router'
import TableSkeletonRows from '@/components/TableSkeletonRows'
import TableStateRow from '@/components/TableStateRow'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { formatShortDateTime } from '../../../lib/format'
import type { Trip } from '../../trips/types'

const COLUMNS = 4

interface InProgressTableProps {
  trips: Trip[]
  loading: boolean
}

export default function InProgressTable({ trips, loading }: InProgressTableProps) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Route</TableHead>
          <TableHead>Driver</TableHead>
          <TableHead>Truck</TableHead>
          <TableHead>Arrives</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {loading && <TableSkeletonRows columns={COLUMNS} rows={4} />}
        {!loading && trips.length === 0 && (
          <TableStateRow colSpan={COLUMNS} variant="empty">
            No trips in progress.
          </TableStateRow>
        )}
        {!loading &&
          trips.map((trip) => (
            <TableRow key={trip.id}>
              <TableCell>
                <Link
  to={`/trips/${trip.id}`}
  className="rounded-sm font-semibold hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
>
  <span className="text-blue-500">{trip.start}</span>
  {' → '}
  <span className="text-yellow-500">{trip.end}</span>
</Link>
              </TableCell>
              <TableCell>
                {trip.driver_name ?? <span className="text-muted-foreground">Unassigned</span>}
              </TableCell>
              <TableCell className="text-muted-foreground tabular-nums">
                {trip.truck_vin ? `…${trip.truck_vin.slice(-6)}` : '—'}
              </TableCell>
              <TableCell className="tabular-nums">
                {formatShortDateTime(trip.arrival_time) ?? <span className="text-muted-foreground">—</span>}
              </TableCell>
            </TableRow>
          ))}
      </TableBody>
    </Table>
  )
}