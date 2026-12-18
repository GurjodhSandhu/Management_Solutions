import { Link, useParams } from 'react-router'

export default function TripDetailPage() {
  const { id } = useParams()
  return (
    <>
      <h1>Trip {id}</h1>
      <p className="text-muted-foreground">Details coming in Step 5.4.</p>
      <Link to="/trips" className="text-primary hover:underline">
        Back to trips
      </Link>
    </>
  )
}