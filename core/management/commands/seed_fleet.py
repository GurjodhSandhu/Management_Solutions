"""Fill the database with realistic demo fleet data.

    python manage.py seed_fleet              # only runs when the tables are empty
    python manage.py seed_fleet --reset      # wipe trucks, drivers and trips first

The numbers mirror the Fleet Manager mockup: 14 trucks, 11 drivers, 47 trips.

bulk_create() skips save() and full_clean(), so nothing here is validated by
Django. The data is built to respect the same rules the services enforce
(statuses match trips, no overlapping planned/active trips per driver or truck).
"""
import random
from datetime import timedelta
from decimal import Decimal

from django.conf import settings
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction
from django.utils import timezone

from core.models import Driver, Trip, Truck

# (start, end, approximate road miles)
ROUTES = [
    ("Vancouver", "Calgary", 600),
    ("Calgary", "Edmonton", 185),
    ("Surrey", "Kelowna", 240),
    ("Kamloops", "Vancouver", 220),
    ("Calgary", "Regina", 470),
    ("Edmonton", "Banff", 250),
    ("Abbotsford", "Kamloops", 190),
    ("Kelowna", "Calgary", 390),
    ("Vancouver", "Prince George", 490),
    ("Edmonton", "Saskatoon", 325),
    ("Regina", "Winnipeg", 355),
    ("Calgary", "Lethbridge", 130),
]

TRUCK_MODELS = {
    "Volvo": ["VNL 860", "VNL 760"],
    "Kenworth": ["T680", "W990"],
    "Freightliner": ["Cascadia"],
    "Peterbilt": ["579", "389"],
    "Mack": ["Anthem"],
    "International": ["LT", "RH"],
    "Western Star": ["49X"],
}

DRIVER_NAMES = [
    "John Smith",
    "Mike Johnson",
    "David Brown",
    "James Wilson",
    "Robert Davis",
    "Chris Miller",
    "Daniel Taylor",
    "Alex Anderson",
    "Matt Thomas",
    "Ryan Martin",
    "Kevin White",
]

N_TRUCKS = 14
N_ACTIVE = 4       # trips in progress (first 4 trucks and drivers are on them)
N_PLANNED = 7
N_COMPLETED = 25
N_INCOMPLETE = 6
N_CANCELED = 5
AVG_MPH = 50


def hours_for(miles):
    return miles / AVG_MPH + 1


def money(miles, cpm):
    return (Decimal(str(round(miles, 1))) * cpm).quantize(Decimal("0.01"))


class Command(BaseCommand):
    help = "Create realistic demo trucks, drivers and trips."

    def add_arguments(self, parser):
        parser.add_argument("--reset", action="store_true",
                            help="Delete all trucks, drivers and trips first.")
        parser.add_argument("--seed", type=int, default=42,
                            help="Random seed, so every run builds the same data.")
        parser.add_argument("--force", action="store_true",
                            help="Allow running when DEBUG is off.")

    @transaction.atomic
    def handle(self, *args, **opts):
        if not settings.DEBUG and not opts["force"]:
            raise CommandError("DEBUG is off. Use --force if you really mean it.")

        has_data = (Truck.objects.exists() or Driver.objects.exists()
                    or Trip.objects.exists())
        if has_data and not opts["reset"]:
            raise CommandError("Tables are not empty. Re-run with --reset to wipe them.")
        if opts["reset"]:
            Trip.objects.all().delete()
            Driver.objects.all().delete()
            Truck.objects.all().delete()

        rng = random.Random(opts["seed"])
        now = timezone.now()

        trucks = self.build_trucks(rng)
        Truck.objects.bulk_create(trucks)       # one INSERT; Postgres fills in the ids

        drivers = self.build_drivers(rng, trucks)
        Driver.objects.bulk_create(drivers)

        trips = self.build_trips(rng, now, trucks, drivers)
        rng.shuffle(trips)                      # mix statuses so page 1 is not all one kind
        Trip.objects.bulk_create(trips)

        self.stdout.write(self.style.SUCCESS(
            f"Created {len(trucks)} trucks, {len(drivers)} drivers, {len(trips)} trips."
        ))

    # ----- trucks -----------------------------------------------------
    def build_trucks(self, rng):
        brands = list(TRUCK_MODELS)
        trucks = []
        for i in range(N_TRUCKS):
            brand = brands[i % len(brands)]
            if i < N_ACTIVE:                                  # on a trip right now
                status = Truck.TruckStatus.UNAVAILABLE
                location = rng.choice([Truck.TruckLocation.ON_ROUTE,
                                       Truck.TruckLocation.In_TRANSIT])
            elif i == N_ACTIVE:                               # the one in the shop
                status = Truck.TruckStatus.IN_REPAIR
                location = Truck.TruckLocation.AT_DEPOT
            else:
                status = Truck.TruckStatus.AVAILABLE
                location = rng.choice([Truck.TruckLocation.AT_DEPOT,
                                       Truck.TruckLocation.AT_DEPOT,
                                       Truck.TruckLocation.ARRIVED_DESTINATION])
            trucks.append(Truck(
                vin=f"1HGCM82633A{4352 + i:06d}",             # 11 + 6 = 17 characters
                brand=brand,
                make=rng.choice(TRUCK_MODELS[brand]),
                year=rng.randint(2015, 2024),
                mileage=rng.randint(80_000, 650_000),
                plate=f"BC {rng.randint(1000, 9999)}{rng.choice('ABCDEFGHJKLMNPRSTUVWXYZ')}",
                truck_status=status,
                truck_location=location,
            ))
        return trucks

    # ----- drivers ----------------------------------------------------
    def build_drivers(self, rng, trucks):
        # driver index -> truck index. Drivers 9 and 10 have no truck.
        own_truck = {0: 0, 1: 1, 2: 2, 3: 3, 4: 5, 5: 6, 6: 7, 7: 8, 8: 9}
        drivers = []
        for i, name in enumerate(DRIVER_NAMES):
            on_trip = i < N_ACTIVE
            drivers.append(Driver(
                driver_name=name,
                driver_licensenumber=f"BC-{rng.randint(1_000_000, 9_999_999)}",
                driver_status=(Driver.DriverStatus.UNAVAILABLE if on_trip
                               else Driver.DriverStatus.AVAILABLE),
                truck=trucks[own_truck[i]] if i in own_truck else None,
            ))
        return drivers

    # ----- trips ------------------------------------------------------
    def build_trips(self, rng, now, trucks, drivers):
        S = Trip.TripStatus
        trips = []

        def trip(route, status, departure, arrival, driver=None, truck=None,
                 actual=0.0, loaded=0.0, empty=0.0, cpm=Decimal("0"), pay=None):
            start, end, miles = route
            return Trip(
                start=start, end=end, status=status,
                departure_time=departure, arrival_time=arrival,
                driver=driver, truck=truck, planned_miles=miles,
                actual_miles=actual, loaded_miles=loaded, empty_miles=empty,
                cpm=cpm, pay=pay,
            )

        def random_cpm():
            return Decimal(rng.choice(["0.55", "0.60", "0.65", "0.70", "0.75", "0.80"]))

        # In progress: started a while ago, still due to arrive in the future.
        for k in range(N_ACTIVE):
            route = ROUTES[k]
            total = hours_for(route[2])
            elapsed = rng.uniform(0.2, 0.8) * total
            departure = now - timedelta(hours=elapsed)
            cpm = random_cpm()
            trips.append(trip(
                route, S.IN_PROGRESS, departure, departure + timedelta(hours=total),
                driver=drivers[k], truck=trucks[k],
                actual=round(route[2] * elapsed / total, 1),
                cpm=cpm, pay=money(route[2], cpm),
            ))

        # Planned: one per two days in the future, so windows never overlap.
        # Only drivers 4+ and trucks 5+ are free; the first three are incomplete on purpose.
        free_drivers, free_trucks = drivers[N_ACTIVE:], trucks[N_ACTIVE + 1:]
        base = now.replace(hour=7, minute=0, second=0, microsecond=0)
        for k in range(N_PLANNED):
            route = ROUTES[(k + 4) % len(ROUTES)]
            departure = base + timedelta(days=2 + 2 * k)
            arrival = departure + timedelta(hours=hours_for(route[2]))
            driver = None if k in (0, 1) else free_drivers[k % len(free_drivers)]
            truck = None if k in (0, 2) else free_trucks[k % len(free_trucks)]
            cpm, pay = Decimal("0"), None
            if driver and truck:
                cpm = random_cpm()
                pay = money(route[2], cpm)
            trips.append(trip(route, S.PLANNED, departure, arrival,
                              driver=driver, truck=truck, cpm=cpm, pay=pay))

        # Completed: finished at some point in the last 60 days.
        for _ in range(N_COMPLETED):
            route = rng.choice(ROUTES)
            actual = round(route[2] * rng.uniform(0.97, 1.05), 1)
            departure = now - timedelta(days=rng.uniform(1, 60))
            arrival = departure + timedelta(hours=hours_for(actual))
            loaded = round(actual * 0.88, 1)
            cpm = random_cpm()
            trips.append(trip(
                route, S.COMPLETE, departure, arrival,
                driver=rng.choice(drivers), truck=rng.choice(trucks),
                actual=actual, loaded=loaded, empty=round(actual - loaded, 1),
                cpm=cpm, pay=money(actual, cpm),
            ))

        # Incomplete: stopped part-way, so no arrival time and partial miles.
        for _ in range(N_INCOMPLETE):
            route = rng.choice(ROUTES)
            actual = round(route[2] * rng.uniform(0.3, 0.7), 1)
            departure = now - timedelta(days=rng.uniform(1, 40))
            loaded = round(actual * 0.88, 1)
            cpm = random_cpm()
            trips.append(trip(
                route, S.INCOMPLETE, departure, None,
                driver=rng.choice(drivers), truck=rng.choice(trucks),
                actual=actual, loaded=loaded, empty=round(actual - loaded, 1),
                cpm=cpm, pay=money(actual, cpm),
            ))

        # Canceled: mostly never assigned, like the mockup's "Unassigned".
        for k in range(N_CANCELED):
            route = rng.choice(ROUTES)
            departure = now - timedelta(days=rng.uniform(2, 30))
            arrival = departure + timedelta(hours=hours_for(route[2]))
            assigned = k == 0
            trips.append(trip(
                route, S.CANCELED, departure, arrival,
                driver=rng.choice(drivers) if assigned else None,
                truck=rng.choice(trucks) if assigned else None,
            ))

        return trips