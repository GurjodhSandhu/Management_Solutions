import { useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { PICKER_PAGE_SIZE } from '@/lib/pagination'
import { useDrivers } from '../../drivers/hooks'
import { useTrucks } from '../../trucks/hooks'
import type { TruckStatus } from '../../trucks/types'
import { useAssignDriver, useAssignTruck } from '../hooks'
import type { Trip } from '../types'

// Shown next to a truck in the picker. Available trucks get no suffix.
const TRUCK_SUFFIX: Record<TruckStatus, string> = {
  AV: '',
  UNAV: ' · Unavailable',
  IR: ' · In repair',
  OOS: ' · Out of service',
}

const unassigned = <span className="text-muted-foreground">Unassigned</span>

export default function TripAssignment({ trip }: { trip: Trip }) {
  const planned = trip.status === 'plan'

  // Every driver and truck, so a busy one can still be picked for a future trip.
  const drivers = useDrivers({ pageSize: PICKER_PAGE_SIZE })
  const trucks = useTrucks({ pageSize: PICKER_PAGE_SIZE })
  const assignDriver = useAssignDriver()
  const assignTruck = useAssignTruck()

  const [driverId, setDriverId] = useState(trip.driver != null ? String(trip.driver) : '')
  const [truckId, setTruckId] = useState(trip.truck != null ? String(trip.truck) : '')

  const driverChanged = driverId !== '' && Number(driverId) !== trip.driver
  const truckChanged = truckId !== '' && Number(truckId) !== trip.truck
  const saving = assignDriver.isPending || assignTruck.isPending

  async function save() {
    try {
      if (driverChanged) await assignDriver.mutateAsync({ id: trip.id, driver: Number(driverId) })
      if (truckChanged) await assignTruck.mutateAsync({ id: trip.id, truck: Number(truckId) })
      toast.success('Assignment saved')
    } catch (err) {
      // If the driver saved and the truck was refused, the driver stays saved.
      toast.error('Could not save assignment', {
        description: err instanceof Error ? err.message : undefined,
      })
    }
  }

  const driverList = drivers.data?.results ?? []
  const truckList = trucks.data?.results ?? []

  if (!planned) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Assignment</CardTitle>
          <CardDescription>The driver and truck can only change while a trip is planned.</CardDescription>
        </CardHeader>
        <CardContent className="block">
          <dl>
            <div className="flex items-baseline justify-between gap-4 border-b border-border/60 py-2.5">
              <dt className="text-muted-foreground">Driver</dt>
              <dd className="text-right font-semibold">{trip.driver_name || unassigned}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-4 py-2.5">
              <dt className="text-muted-foreground">Truck</dt>
              <dd className="text-right font-semibold tabular-nums">{trip.truck_vin || unassigned}</dd>
            </div>
          </dl>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Assignment</CardTitle>
        <CardDescription>Choose who drives and which truck goes.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="assign-driver">Driver</Label>
          <Select value={driverId} onValueChange={setDriverId} disabled={drivers.isLoading || saving}>
            <SelectTrigger id="assign-driver" className="w-full">
              <SelectValue placeholder={drivers.isLoading ? 'Loading drivers…' : 'Select a driver'} />
            </SelectTrigger>
            <SelectContent>
              {driverList.map((driver) => (
                <SelectItem key={driver.id} value={String(driver.id)}>
                  {driver.driver_name}
                  {driver.driver_status === 'ua' ? ' · Unavailable' : ''}
                </SelectItem>
              ))}
              {/* The current driver stays selectable even if the list didn't include them. */}
              {trip.driver != null && !driverList.some((d) => d.id === trip.driver) && (
                <SelectItem value={String(trip.driver)}>{trip.driver_name ?? `Driver ${trip.driver}`}</SelectItem>
              )}
            </SelectContent>
          </Select>
          {drivers.error && (
            <p role="alert" className="text-sm text-destructive">
              Couldn't load drivers: {drivers.error.message}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="assign-truck">Truck</Label>
          <Select value={truckId} onValueChange={setTruckId} disabled={trucks.isLoading || saving}>
            <SelectTrigger id="assign-truck" className="w-full">
              <SelectValue placeholder={trucks.isLoading ? 'Loading trucks…' : 'Select a truck'} />
            </SelectTrigger>
            <SelectContent>
              {truckList.map((truck) => {
                const broken = truck.truck_status === 'IR' || truck.truck_status === 'OOS'
                return (
                  <SelectItem key={truck.id} value={String(truck.id)} disabled={broken}>
                    {truck.vin}
                    {truck.truck_status ? TRUCK_SUFFIX[truck.truck_status] : ''}
                  </SelectItem>
                )
              })}
              {trip.truck != null && !truckList.some((t) => t.id === trip.truck) && (
                <SelectItem value={String(trip.truck)}>{trip.truck_vin ?? `Truck ${trip.truck}`}</SelectItem>
              )}
            </SelectContent>
          </Select>
          {trucks.error && (
            <p role="alert" className="text-sm text-destructive">
              Couldn't load trucks: {trucks.error.message}
            </p>
          )}
        </div>

        <p className="text-sm text-muted-foreground">
          Unavailable drivers and trucks are listed so you can plan ahead, but a trip can only start when both are
          Available. Trucks in repair or out of service can't be picked.
        </p>
      </CardContent>
      <CardFooter>
        <Button onClick={save} disabled={saving || (!driverChanged && !truckChanged)}>
          {saving ? 'Saving…' : 'Save assignment'}
        </Button>
      </CardFooter>
    </Card>
  )
}