import { Ellipsis } from 'lucide-react'
import StatusBadge from '@/components/StatusBadge'
import TableSkeletonRows from '@/components/TableSkeletonRows'
import TableStateRow from '@/components/TableStateRow'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { TRUCK_LOCATION_LABELS } from '../types'
import type { Truck } from '../types'

const COLUMNS = 7
const dash = <span className="text-muted-foreground">—</span>

interface TruckTableProps {
  trucks: Truck[]
  isLoading: boolean
  errorMessage: string | null
  onEdit: (truck: Truck) => void // the table only reports the click; the page decides what happens
  onDelete: (truck: Truck) => void
}

export default function TruckTable({ trucks, isLoading, errorMessage, onEdit, onDelete }: TruckTableProps) {
  const ready = !isLoading && !errorMessage

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>VIN</TableHead>
          <TableHead>Brand</TableHead>
          <TableHead>Plate</TableHead>
          <TableHead className="text-right">Mileage</TableHead>
          <TableHead>Location</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>
            <span className="sr-only">Actions</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {isLoading && <TableSkeletonRows columns={COLUMNS} />}
        {!isLoading && errorMessage && (
          <TableStateRow colSpan={COLUMNS} variant="error">
            Couldn't load trucks: {errorMessage}
          </TableStateRow>
        )}
        {ready && trucks.length === 0 && (
          <TableStateRow colSpan={COLUMNS} variant="empty">
            No trucks found.
          </TableStateRow>
        )}
        {ready &&
          trucks.map((truck) => (
            <TableRow key={truck.id}>
              <TableCell className="font-semibold tabular-nums">{truck.vin}</TableCell>
              <TableCell>{truck.brand || dash}</TableCell>
              <TableCell>{truck.plate || dash}</TableCell>
              <TableCell className="text-right tabular-nums">
                {truck.mileage != null ? truck.mileage.toLocaleString('en-CA') : dash}
              </TableCell>
              <TableCell>
                {truck.truck_location ? TRUCK_LOCATION_LABELS[truck.truck_location] : dash}
              </TableCell>
              <TableCell>
                <StatusBadge kind="truck" status={truck.truck_status} />
              </TableCell>
              <TableCell>
                <div className="flex items-center justify-end gap-1">
                  <Button variant="ghost" size="sm" onClick={() => onEdit(truck)}>
                    Edit
                  </Button>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`More actions for truck ${truck.vin}`}
                      >
                        <Ellipsis />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem variant="destructive" onSelect={() => onDelete(truck)}>
                        Delete truck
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