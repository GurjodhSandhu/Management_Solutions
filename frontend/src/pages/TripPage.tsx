import { useState } from 'react'
import TripTable from '../features/trips/components/TripTable'
import TripInputForm from '../features/trips/components/TripInputForm'
import TripUpdateForm from '../features/trips/components/TripUpdateForm'
import { useTrips, useDeleteTrip, useStartTrip, useCompleteTrip, useCancelTrip, useIncompleteTrip } from '../features/trips/hooks'
import type {Trip} from "../features/trips/types.ts";

function TripPage() {
  const { data, isLoading, error } = useTrips()
  const deleteTrip = useDeleteTrip()
  const startTrip = useStartTrip()
  const completeTrip = useCompleteTrip()
  const incompleteTrip = useIncompleteTrip()
  const cancelTrip = useCancelTrip()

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

  function handleCompleteTrip(trip: Trip) {
    if (!window.confirm(`Complete trip ${trip.id}? This can't be undone.`)) return
    completeTrip.mutate(trip.id)
  }
  function handleIncompleteTrip(trip: Trip) {
    if (!window.confirm(`Mark trip ${trip.id} incomplete? This can't be undone.`)) return
    incompleteTrip.mutate(trip.id)
  }
  function handleCancelTrip(trip: Trip) {
    if (!window.confirm(`Cancel trip ${trip.id}? This can't be undone.`)) return
    cancelTrip.mutate(trip.id)
  }

  // one message for whichever action failed
  const actionError = [startTrip, completeTrip, incompleteTrip, cancelTrip]
    .find((m) => m.isError)?.error


  // when the list refreshes after a save. Looking it up from the list keeps it current.
  const [editingId, setEditingId] = useState<number | null>(null)
  const editingTrip = data?.results.find((trip) => trip.id === editingId) ?? null

  function closeEditor() {
    setEditingId(null)
  }

  return (
    <div>
      <h1>Trips</h1>

      {isLoading && <p>Loading trips…</p>}
      {error && <p role="alert">Couldn't load trips: {error.message}</p>}


      {actionError && <p role="alert">{actionError.message}</p>}

       {data && (
        <TripTable
          trips={data.results}
          onEdit={(trip) => setEditingId(trip.id)}
          onDelete={handleDelete}
          onStart={handleStartTrip}
          onComplete={handleCompleteTrip}
          onIncomplete={handleIncompleteTrip}
          onCancel={handleCancelTrip}
        />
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