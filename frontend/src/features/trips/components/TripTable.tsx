import { Ellipsis } from 'lucide-react'
import { Link } from 'react-router'
import StatusBadge from '@/components/StatusBadge'
import TableSkeletonRows from '@/components/TableSkeletonRows'
import TableStateRow from '@/components/TableStateRow'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { formatMoney, formatShortDateTime } from '../../../lib/format'
import type { Trip } from '../types'

const COLUMNS = 8
const dash = <span className="text-muted-foreground">—</span>
const unassigned = <span className="text-muted-foreground">Unassigned</span>

interface TripTableProps {
  trips: Trip[]
  isLoading: boolean
  errorMessage: string | null
  emptyMessage: string
  onEdit: (trip: Trip) => void
  onDelete: (trip: Trip) => void
  onStart: (trip: Trip) => void
  onComplete: (trip: Trip) => void
  onIncomplete: (trip: Trip) => void
  onCancel: (trip: Trip) => void
}

function PrimaryAction({
  trip,
  onStart,
  onComplete,
}: {
  trip: Trip
  onStart: (trip: Trip) => void
  onComplete: (trip: Trip) => void
}) {
  if (trip.status === 'plan') {
    if (trip.driver == null || trip.truck == null) {
      return (
        <Button asChild variant="outline" size="sm">
          <Link to={`/trips/${trip.id}`}>Assign</Link>
        </Button>
      )
    }
    return (
      <Button variant="outline" size="sm" onClick={() => onStart(trip)}>
        Start
      </Button>
    )
  }
  if (trip.status === 'inpro') {
    return (
      <Button variant="outline" size="sm" onClick={() => onComplete(trip)}>
        Complete
      </Button>
    )
  }
  return (
    <Button asChild variant="ghost" size="sm">
      <Link to={`/trips/${trip.id}`}>View</Link>
    </Button>
  )
}

export default function TripTable({
  trips,
  isLoading,
  errorMessage,
  emptyMessage,
  onEdit,
  onDelete,
  onStart,
  onComplete,
  onIncomplete,
  onCancel,
}: TripTableProps) {
  const ready = !isLoading && !errorMessage

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Route</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Driver</TableHead>
          <TableHead>Truck</TableHead>
          <TableHead>Departure</TableHead>
          <TableHead className="text-right">Miles</TableHead>
          <TableHead className="text-right">Pay</TableHead>
          <TableHead>
            <span className="sr-only">Actions</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {isLoading && <TableSkeletonRows columns={COLUMNS} />}
        {!isLoading && errorMessage && (
          <TableStateRow colSpan={COLUMNS} variant="error">
            Couldn't load trips: {errorMessage}
          </TableStateRow>
        )}
        {ready && trips.length === 0 && (
          <TableStateRow colSpan={COLUMNS} variant="empty">
            {emptyMessage}
          </TableStateRow>
        )}
        {ready &&
          trips.map((trip) => (
            <TableRow key={trip.id}>
              <TableCell>
                <Link
                  to={`/trips/${trip.id}`}
                  className="rounded-sm font-semibold hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                  {trip.start} → {trip.end}
                </Link>
              </TableCell>
              <TableCell>
                <StatusBadge kind="trip" status={trip.status} />
              </TableCell>
              <TableCell>{trip.driver_name || unassigned}</TableCell>
              <TableCell className="tabular-nums">
                {trip.truck_vin ? (
                  <span title={trip.truck_vin}>…{trip.truck_vin.slice(-6)}</span>
                ) : (
                  unassigned
                )}
              </TableCell>
              <TableCell className="tabular-nums">
                {formatShortDateTime(trip.departure_time) ?? dash}
              </TableCell>
              <TableCell className="text-right tabular-nums">
                {trip.planned_miles.toLocaleString('en-CA')}
              </TableCell>
              <TableCell className="text-right tabular-nums">
                {formatMoney(trip.pay) ?? dash}
              </TableCell>
              <TableCell>
                <div className="flex items-center justify-end gap-1">
                  <PrimaryAction trip={trip} onStart={onStart} onComplete={onComplete} />
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`More actions for trip ${trip.id}`}
                      >
                        <Ellipsis />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onSelect={() => onEdit(trip)}>Edit trip</DropdownMenuItem>
                      {trip.status === 'plan' && (
                        <DropdownMenuItem onSelect={() => onCancel(trip)}>Cancel trip</DropdownMenuItem>
                      )}
                      {trip.status === 'inpro' && (
                        <DropdownMenuItem onSelect={() => onIncomplete(trip)}>
                          Mark incomplete
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuSeparator />
                      <DropdownMenuItem variant="destructive" onSelect={() => onDelete(trip)}>
                        Delete trip
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </TableCell>
            </TableRow>
          ))}
      </TableBody>
    </Table>
  )
}