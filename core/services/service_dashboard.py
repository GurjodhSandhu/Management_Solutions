from django.db.models import Count, F, Q

from core.models import Driver, Trip, Truck

# How many rows the dashboard lists. The counts above them always cover everything.
ATTENTION_LIMIT = 10
IN_PROGRESS_LIMIT = 10


def get_summary() -> dict:
    """Everything the dashboard shows, in a handful of queries.

    Counts come from single aggregate queries. The two lists are capped, and
    `attention.count` says how many items exist in total.
    """
    planned = Q(status=Trip.TripStatus.PLANNED)
    needs_assignment = Q(driver__isnull=True) | Q(truck__isnull=True)

    trips = Trip.objects.aggregate(
        active=Count("id", filter=Q(status=Trip.TripStatus.IN_PROGRESS)),
        planned=Count("id", filter=planned),
        planned_needing_assignment=Count("id", filter=planned & needs_assignment),
    )
    trucks = Truck.objects.aggregate(
        total=Count("id"),
        available=Count("id", filter=Q(truck_status=Truck.TruckStatus.AVAILABLE)),
        in_repair=Count("id", filter=Q(truck_status=Truck.TruckStatus.IN_REPAIR)),
    )
    drivers = Driver.objects.aggregate(
        total=Count("id"),
        available=Count("id", filter=Q(driver_status=Driver.DriverStatus.AVAILABLE)),
    )

    # Needs attention: planned trips missing a driver or truck (soonest departure first),
    # then trucks in repair.
    trips_to_fix = (
        Trip.objects.filter(planned & needs_assignment)
        .order_by(F("departure_time").asc(nulls_last=True), "id")[:ATTENTION_LIMIT]
    )
    items = [
        {
            "type": "trip",
            "id": trip.id,
            "start": trip.start,
            "end": trip.end,
            "missing_driver": trip.driver_id is None,
            "missing_truck": trip.truck_id is None,
        }
        for trip in trips_to_fix
    ]
    room = ATTENTION_LIMIT - len(items)
    if room > 0:
        repairs = Truck.objects.filter(truck_status=Truck.TruckStatus.IN_REPAIR).order_by("id")[:room]
        items += [{"type": "truck", "id": t.id, "vin": t.vin} for t in repairs]

    in_progress = (
        Trip.objects.filter(status=Trip.TripStatus.IN_PROGRESS)
        .select_related("driver", "truck")
        .order_by(F("arrival_time").asc(nulls_last=True), "id")[:IN_PROGRESS_LIMIT]
    )

    return {
        "trips": trips,
        "trucks": trucks,
        "drivers": drivers,
        "attention": {"count": trips["planned_needing_assignment"] + trucks["in_repair"], "items": items},
        "in_progress": in_progress,  # a queryset; the view serializes it
    }