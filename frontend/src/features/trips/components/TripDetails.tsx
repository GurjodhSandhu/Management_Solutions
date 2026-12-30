import type { ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { formatMoney, formatShortDateTime } from '../../../lib/format'
import type { Trip } from '../types'

const dash = <span className="text-muted-foreground">—</span>

const rate = new Intl.NumberFormat('en-CA', {
  style: 'currency',
  currency: 'CAD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 4,
})

function formatRate(value: string): ReactNode {
  const amount = Number(value)
  return Number.isNaN(amount) || amount === 0 ? dash : `${rate.format(amount)} / mi`
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-border/60 py-2.5 last:border-b-0">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-right font-semibold tabular-nums">{children}</dd>
    </div>
  )
}

interface TripDetailsProps {
  trip: Trip
  onEdit: (trip: Trip) => void
  onDelete: (trip: Trip) => void
}

export default function TripDetails({ trip, onEdit, onDelete }: TripDetailsProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Route and schedule</CardTitle>
      </CardHeader>
      <CardContent className="block">
        <dl>
          <Row label="Start">{trip.start}</Row>
          <Row label="End">{trip.end}</Row>
          <Row label="Departure">{formatShortDateTime(trip.departure_time) ?? dash}</Row>
          <Row label="Arrival">{formatShortDateTime(trip.arrival_time) ?? dash}</Row>
          <Row label="Planned miles">{trip.planned_miles.toLocaleString('en-CA')}</Row>
          <Row label="Actual miles">{trip.actual_miles.toLocaleString('en-CA')}</Row>
          <Row label="Cost per mile">{formatRate(trip.cpm)}</Row>
          <Row label="Pay">{formatMoney(trip.pay) ?? dash}</Row>
        </dl>
      </CardContent>
      <CardFooter className="gap-2">
        <Button variant="outline" onClick={() => onEdit(trip)}>
          Edit details
        </Button>
        <Button variant="ghost" className="text-destructive" onClick={() => onDelete(trip)}>
          Delete trip
        </Button>
      </CardFooter>
    </Card>
  )
}