import { useState } from 'react'
import TripTable from '../features/trips/components/TripTable'
import TripInputForm from '../features/trips/components/TripInputForm'
import TripUpdateForm from '../features/trips/components/TripUpdateForm'
import { useTrips, useDeleteTrip, useStartTrips } from '../features/trips/hooks'
import type {Trip} from "../features/trips/types.ts";

function TripPage() {
  const { data, isLoading, error } = useTrips()
  const deleteTrip = useDeleteTrip()
  const startTrip = useStartTrips()

  function handleDelete(trip: Trip) {
    if (!window.confirm(`Delete trip ${trip.id}?`)) return
    deleteTrip.mutate(trip.id, {
      onSuccess: () => {
        if (editingId === trip.id) setEditingId(null) // close the edit form if it was open on this truck
      },
    })
  }
  function handleStartTrip(trip: Trip) {
    if (!window.confirm(`Start trip ${trip.id}?`)) return
    startTrip.mutate(trip.id)
    }


  // when the list refreshes after a save. Looking it up from the list keeps it current.
  const [editingId, setEditingId] = useState<number | null>(null)
  const editingTrip = data?.results.find((trip) => trip.id === editingId) ?? null

  function closeEditor() {
    setEditingId(null)
  }

  return (
    <div>
      <h1>Trips</h1>

      {isLoading && <p>Loading drivers…</p>}
      {error && <p role="alert">Couldn't load drivers: {error.message}</p>}


      {startTrip.isError && (
    <p role="alert">
      {startTrip.error.message}
    </p>


      )}
      {data && (
        <TripTable trips={data.results}
                   onEdit={(trip) => setEditingId(trip.id)}
                   onDelete={handleDelete}
                   onStart={handleStartTrip} />
      )}

      {editingTrip ? (
        <>
          <h2>Edit trip</h2>
          {/* key makes React rebuild the form with the right values when you switch trucks */}
          <TripUpdateForm
            key={editingTrip.id}
            trip={editingTrip}
            onDone={closeEditor}
            onCancel={closeEditor}
          />
        </>
      ) : (
        <>

          <h2>Add a trip</h2>
          <TripInputForm />
        </>
      )}
    </div>
  )
}

export default TripPage