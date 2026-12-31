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
import { showFrom } from '@/lib/tableColumns'
import { TRUCK_LOCATION_LABELS } from '../types'
import type { Truck } from '../types'

const COLUMNS = 7
// Phone: VIN (with the status badge underneath) and Actions. Columns appear as the screen gets wider.
const COLUMN_CLASSES = [undefined, showFrom.sm, showFrom.lg, showFrom.md, showFrom.xl, showFrom.sm, undefined]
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
          <TableHead className={showFrom.sm}>Brand</TableHead>
          <TableHead className={showFrom.lg}>Plate</TableHead>
          <TableHead className={`text-right ${showFrom.md}`}>Mileage</TableHead>
          <TableHead className={showFrom.xl}>Location</TableHead>
          <TableHead className={showFrom.sm}>Status</TableHead>
          <TableHead>
            <span className="sr-only">Actions</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {isLoading && <TableSkeletonRows columns={COLUMNS} columnClasses={COLUMN_CLASSES} />}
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
              <TableCell className="font-semibold tabular-nums">
                {truck.vin}
                <div className="mt-1 sm:hidden">
                  <StatusBadge kind="truck" status={truck.truck_status} />
                </div>
              </TableCell>
              <TableCell className={`whitespace-normal ${showFrom.sm}`}>{truck.brand || dash}</TableCell>
              <TableCell className={showFrom.lg}>{truck.plate || dash}</TableCell>
              <TableCell className={`text-right tabular-nums ${showFrom.md}`}>
                {truck.mileage != null ? truck.mileage.toLocaleString('en-CA') : dash}
              </TableCell>
              <TableCell className={showFrom.xl}>
                {truck.truck_location ? TRUCK_LOCATION_LABELS[truck.truck_location] : dash}
              </TableCell>
              <TableCell className={showFrom.sm}>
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