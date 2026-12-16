import type { Trip } from '../types'
import { TRIP_STATUS_LABELS } from '../types'
import { formatDateTime } from '../../../lib/format'

interface TripTableProps {
  trips: Trip[]
  onEdit: (trip: Trip) => void
  onDelete: (trip: Trip) => void
  onStart: (trip: Trip) => void
  onComplete: (trip: Trip) => void
  onIncomplete: (trip: Trip) => void
  onCancel: (trip: Trip) => void
}

function TripTable({
  trips, onEdit, onDelete, onStart, onComplete, onIncomplete, onCancel,
}: TripTableProps) {

  if (trips.length === 0) {
    return <p>No trips yet</p>
  }

  return (
    <table>
      <thead>
        <tr>
          <th>Start</th>
          <th>End</th>
          <th>Status</th>
          <th>Driver</th>
          <th>Truck</th>
          <th>Departure</th>
          <th>Arrival</th>
          <th>Planned miles</th>
          <th>Actual miles</th>
          <th>Cost per mile</th>
          <th>Pay</th>
          <th></th>
        </tr>
      </thead>
      <tbody>
        {trips.map((trip) => (
          <tr key={trip.id}>
            <td>{trip.start}</td>
            <td>{trip.end}</td>
            <td>{TRIP_STATUS_LABELS[trip.status]}</td>
            <td>{trip.driver_name ?? '-'}</td>
            <td>{trip.truck_vin ?? '-'}</td>
            <td>{formatDateTime(trip.departure_time)}</td>
            <td>{formatDateTime(trip.arrival_time)}</td>
            <td>{trip.planned_miles}</td>
            <td>{trip.actual_miles}</td>
            <td>{trip.cpm}</td>
            <td>{trip.pay ?? '-'}</td>
            <td>
              <button type="button" onClick={() => onEdit(trip)}>
                Edit
              </button>
              <button type="button" onClick={() => onDelete(trip)}>
                Delete

              </button>{trip.status === 'plan' && (
              <>
            <button type="button" onClick={() => onStart(trip)}>Start</button>
            <button type="button" onClick={() => onCancel(trip)}>Cancel</button>
            </>
            )}
          {trip.status === 'inpro' && (
          <>
            <button type="button" onClick={() => onComplete(trip)}>Complete</button>
            <button type="button" onClick={() => onIncomplete(trip)}>Incomplete</button>
          </>
        )}

            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export default TripTable