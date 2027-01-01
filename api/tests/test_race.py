import threading, pytest
from django.db import connection
from core.models import Trip, Driver, Truck
from core.services import service_trip

@pytest.mark.django_db(transaction=True)
def test_start_race():
    d = Driver.objects.create(driver_name="d")
    ids = [Trip.objects.create(start="a", end="b", driver=d, truck=Truck.objects.create()).id
           for _ in range(2)]
    bar, res = threading.Barrier(2), []

    def run(trip_id):
        try:
            bar.wait()
            service_trip.start_trip(trip_id)
            res.append("ok")
        except Exception as e:
            res.append(type(e).__name__)
        finally:
            connection.close()

    threads = [threading.Thread(target=run, args=(i,)) for i in ids]
    [t.start() for t in threads]
    [t.join() for t in threads]
    assert sorted(res) == ["ValidationError", "ok"], res