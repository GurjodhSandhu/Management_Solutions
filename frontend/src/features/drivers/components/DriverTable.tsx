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
import type { Driver } from '../types'

const COLUMNS = 5
const dash = <span className="text-muted-foreground">—</span>

interface DriverTableProps {
  drivers: Driver[]
  isLoading: boolean
  errorMessage: string | null
  onEdit: (driver: Driver) => void // the table only reports the click; the page decides what happens
  onDelete: (driver: Driver) => void
}

export default function DriverTable({ drivers, isLoading, errorMessage, onEdit, onDelete }: DriverTableProps) {
  const ready = !isLoading && !errorMessage

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>License</TableHead>
          <TableHead>Truck</TableHead>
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
            Couldn't load drivers: {errorMessage}
          </TableStateRow>
        )}
        {ready && drivers.length === 0 && (
          <TableStateRow colSpan={COLUMNS} variant="empty">
            No drivers found.
          </TableStateRow>
        )}
        {ready &&
          drivers.map((driver) => (
            <TableRow key={driver.id}>
              <TableCell className="font-semibold">{driver.driver_name || dash}</TableCell>
              <TableCell className="tabular-nums">{driver.driver_licensenumber || dash}</TableCell>
              <TableCell className="tabular-nums">
                {driver.truck_vin ? (
                  <span title={driver.truck_vin}>…{driver.truck_vin.slice(-6)}</span>
                ) : (
                  dash
                )}
              </TableCell>
              <TableCell>
                <StatusBadge kind="driver" status={driver.driver_status} />
              </TableCell>
              <TableCell>
                <div className="flex items-center justify-end gap-1">
                  <Button variant="ghost" size="sm" onClick={() => onEdit(driver)}>
                    Edit
                  </Button>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`More actions for ${driver.driver_name}`}
                      >
                        <Ellipsis />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem variant="destructive" onSelect={() => onDelete(driver)}>
                        Delete driver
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