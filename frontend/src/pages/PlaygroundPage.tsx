import TableSkeletonRows from '@/components/TableSkeletonRows'
import { Skeleton } from '@/components/ui/skeleton'
import { toast } from 'sonner'
import { useState } from 'react'
import TableStateRow from '@/components/TableStateRow'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

import PageHeader from '@/components/PageHeader'
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

import { Link } from 'react-router'
import { Plus, Trash2 } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import StatusBadge from '@/components/StatusBadge'
import ConfirmDialog from '@/components/ConfirmDialog'

import { Button } from '@/components/ui/button'
export default function PlaygroundPage() {
  type Mode = 'data' | 'loading' | 'empty' | 'error'
  const [mode, setMode] = useState<Mode>('data')
  const drivers = [
  { id: 1, name: 'Sam Dhillon', license: 'BC-1234567', status: 'av', truck: '004352' },
  { id: 2, name: 'Priya Nair', license: 'BC-7654321', status: 'ua', truck: '004353' },
  { id: 3, name: 'Lee Chan', license: 'BC-1112223', status: 'av', truck: '-' },
]
  const [confirmOpen, setConfirmOpen] = useState(false)
const [deleting, setDeleting] = useState(false)

function fakeDelete() {
  setDeleting(true)
  setTimeout(() => {
    setDeleting(false)
    setConfirmOpen(false)
    toast.success('driver sam deleted')
  }, 1500)
}

  return (
    <div className="flex max-w-xl flex-col gap-8 p-4">
      <section className="flex flex-col gap-3">
  <h2>Status badges</h2>

  <div className="flex flex-wrap gap-2">
    <StatusBadge kind="trip" status="plan" />
    <StatusBadge kind="trip" status="inpro" />
    <StatusBadge kind="trip" status="com" />
    <StatusBadge kind="trip" status="inc" />
    <StatusBadge kind="trip" status="can" />
  </div>
  <div className="flex flex-wrap gap-2">
    <StatusBadge kind="truck" status="AV" />
    <StatusBadge kind="truck" status="UNAV" />
    <StatusBadge kind="truck" status="IR" />
    <StatusBadge kind="truck" status="OOS" />
  </div>
  <div className="flex flex-wrap gap-2">
    <StatusBadge kind="driver" status="av" />
    <StatusBadge kind="driver" status="ua" />
    <StatusBadge kind="driver" status="zzz" />
    <StatusBadge kind="driver" status={null} />
  </div>
</section>
            <section className="flex flex-col gap-4">
        <h2>Table states</h2>

        <div className="flex flex-col gap-2">
          <Label htmlFor="mode">Show state</Label>
          <Select value={mode} onValueChange={(value) => setMode(value as Mode)}>
            <SelectTrigger id="mode" className="w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="data">Data</SelectItem>
              <SelectItem value="loading">Loading</SelectItem>
              <SelectItem value="empty">Empty</SelectItem>
              <SelectItem value="error">Error</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Card className="gap-0 py-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>License</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Truck</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {mode === 'loading' && <TableSkeletonRows columns={5} />}
              {mode === 'error' && (
                <TableStateRow colSpan={5} variant="error">Couldn't load drivers. Try again.</TableStateRow>
              )}
              {mode === 'empty' && (
                <TableStateRow colSpan={5} variant="empty">No drivers yet. Add your first one.</TableStateRow>
              )}
              {mode === 'data' &&
                drivers.map((driver) => (
                  <TableRow key={driver.id}>
                    <TableCell className="font-semibold">{driver.name}</TableCell>
                    <TableCell className="tabular-nums">{driver.license}</TableCell>
                    <TableCell><StatusBadge kind="driver" status={driver.status} /></TableCell>
                    <TableCell className="text-muted-foreground tabular-nums">{driver.truck}</TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="sm">Edit</Button>
                      <Button variant="ghost" size="sm" className="text-destructive">Delete</Button>
                    </TableCell>
                  </TableRow>
                ))}
            </TableBody>
          </Table>
        </Card>

        <Card>
          <CardContent className="flex flex-col gap-3">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-9 w-16" />
            <Skeleton className="h-3 w-36" />
          </CardContent>
        </Card>
      </section>
      <section className="flex flex-col gap-3">
        <h2>Variants</h2>
        <div className="flex flex-wrap items-center gap-2">
          <Button>Default</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="destructive">Destructive</Button>
          <Button variant="link">Link</Button>
        </div>

        <h2>Sizes</h2>
        <div className="flex flex-wrap items-center gap-2">
          <Button size="xs">Extra small</Button>
          <Button size="sm">Small</Button>
          <Button>Default</Button>
          <Button size="lg">Large</Button>
        </div>

        <h2>With icons, disabled, and as a link</h2>
        <div className="flex flex-wrap items-center gap-2">
          <Button>
            <Plus /> New trip
          </Button>
          <Button variant="outline" size="icon" aria-label="Delete">
            <Trash2 />
          </Button>
          <Button disabled>Disabled</Button>
          <Button asChild variant="secondary">
            <Link to="/trips">Go to trips</Link>
          </Button>
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <h2>Form controls</h2>

        <div className="flex flex-col gap-2">
          <Label htmlFor="driver-name">Driver name</Label>
          <Input id="driver-name" placeholder="e.g. Sam Dhillon" />
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="license">License number</Label>
          <Input id="license" aria-invalid defaultValue="12" />
          <p className="text-xs text-destructive">License number is too short</p>
        </div>
        <PageHeader
  title="Trips"
  description="Plan, assign and track every trip."
  action={
    <Button>
      <Plus /> New trip
    </Button>
  }
/>

<Card>
  <CardHeader>
    <CardTitle>Needs attention</CardTitle>
    <CardDescription>3 items need action</CardDescription>
    <CardAction>
      <Button variant="outline" size="sm">View all</Button>
    </CardAction>
  </CardHeader>
  <CardContent className="flex flex-col gap-3">
    <p><strong>Trip 31</strong> Vancouver → Calgary has no driver</p>
    <p><strong>Trip 34</strong> Surrey → Kelowna has no truck</p>
    <p><strong>Truc 004355</strong> is in repair</p>
  </CardContent>
</Card>

        <div className="flex flex-col gap-2">
          <Label htmlFor="status">Status</Label>
          <Select defaultValue="av">
            <SelectTrigger id="status" className="w-full">
              <SelectValue placeholder="Choose a status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="av">Available</SelectItem>
              <SelectItem value="ua">Unavailable</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </section>
      <Button variant="destructive" onClick={() => setConfirmOpen(true)}>
  Delete driver
</Button>

<ConfirmDialog
  open={confirmOpen}
  onOpenChange={setConfirmOpen}
  title="Delete Sam Dhillon?"
  description="This permanently removes the driver. This cannot be undone."
  confirmLabel="Delete driver"
  destructive
  pending={deleting}
  onConfirm={fakeDelete}
/>
      <div className="flex flex-wrap gap-2">
  <Button variant="outline" onClick={() => toast('Plain message')}>Default</Button>
  <Button variant="outline" onClick={() => toast.success('Trip 31 started')}>Success</Button>
  <Button variant="outline" onClick={() => toast.error('Could not save truck')}>Error</Button>
  <Button
    variant="outline"
    onClick={() =>
      toast.error('Could not delete driver', {
        description: 'This driver is assigned to an active trip.',
      })
    }
  >
    Error with detail
  </Button>
</div>
    </div>
  )
}