from datetime import datetime, timezone

import pytest

from core.models import Driver, Trip, Truck
from core.services.service_dashboard import ATTENTION_LIMIT

URL = "/api/dashboard/"


def at(day, hour=12):
    return datetime(2026, 12, day, hour, 0, tzinfo=timezone.utc)


def make_truck(vin_tail, status=Truck.TruckStatus.AVAILABLE):
    return Truck.objects.create(vin=f"1HGCM82633A{vin_tail:06d}", truck_status=status)


def make_driver(name, status=Driver.DriverStatus.AVAILABLE):
    return Driver.objects.create(driver_name=name, driver_status=status)


def test_dashboard_requires_login(anon_client):
    assert anon_client.get(URL).status_code == 401


def test_dashboard_needs_admin_or_dispatcher(regular_client):
    assert regular_client.get(URL).status_code == 403


def test_dashboard_works_for_dispatcher(dispatcher_client):
    assert dispatcher_client.get(URL).status_code == 200


def test_dashboard_with_no_data(admin_client):
    res = admin_client.get(URL)
    assert res.status_code == 200
    assert res.data["trips"] == {"active": 0, "planned": 0, "planned_needing_assignment": 0}
    assert res.data["trucks"] == {"total": 0, "available": 0, "in_repair": 0}
    assert res.data["drivers"] == {"total": 0, "available": 0}
    assert res.data["attention"] == {"count": 0, "items": []}
    assert res.data["in_progress"] == []


def test_dashboard_counts(admin_client):
    t1 = make_truck(1)
    t2 = make_truck(2)
    make_truck(3, Truck.TruckStatus.UNAVAILABLE)
    make_truck(4, Truck.TruckStatus.IN_REPAIR)
    make_truck(5, Truck.TruckStatus.OUT_OF_SERVICE)
    d1 = make_driver("Sam")
    d2 = make_driver("Priya")
    make_driver("Lee", Driver.DriverStatus.UNAVAILABLE)

    # 2 in progress, 4 planned (1 fully assigned, 3 missing something), 2 finished
    Trip.objects.create(start="a", end="b", status="inpro", driver=d1, truck=t1)
    Trip.objects.create(start="c", end="d", status="inpro", driver=d2, truck=t2)
    Trip.objects.create(start="e", end="f", status="plan", driver=d1, truck=t1)
    Trip.objects.create(start="g", end="h", status="plan", truck=t1)
    Trip.objects.create(start="i", end="j", status="plan", driver=d1)
    Trip.objects.create(start="k", end="l", status="plan")
    Trip.objects.create(start="m", end="n", status="com")
    Trip.objects.create(start="o", end="p", status="can")

    res = admin_client.get(URL)
    assert res.data["trips"] == {"active": 2, "planned": 4, "planned_needing_assignment": 3}
    assert res.data["trucks"] == {"total": 5, "available": 2, "in_repair": 1}
    assert res.data["drivers"] == {"total": 3, "available": 2}
    assert res.data["attention"]["count"] == 4  # 3 trips to fix + 1 truck in repair


def test_attention_lists_trips_first_soonest_departure_first_then_repairs(admin_client):
    d = make_driver("Sam")
    t = make_truck(1)
    later = Trip.objects.create(start="Surrey", end="Kelowna", status="plan", driver=d, departure_time=at(20))
    sooner = Trip.objects.create(start="Vancouver", end="Calgary", status="plan", truck=t, departure_time=at(16))
    unscheduled = Trip.objects.create(start="X", end="Y", status="plan", departure_time=None)
    repair = make_truck(4, Truck.TruckStatus.IN_REPAIR)

    items = admin_client.get(URL).data["attention"]["items"]
    assert [(i["type"], i["id"]) for i in items] == [
        ("trip", sooner.id),
        ("trip", later.id),
        ("trip", unscheduled.id),  # no departure time sorts last
        ("truck", repair.id),
    ]
    assert items[0]["missing_driver"] is True and items[0]["missing_truck"] is False
    assert items[1]["missing_driver"] is False and items[1]["missing_truck"] is True
    assert items[2]["missing_driver"] is True and items[2]["missing_truck"] is True
    assert items[3]["vin"] == repair.vin


def test_attention_ignores_trips_that_are_not_planned_or_are_fully_assigned(admin_client):
    d = make_driver("Sam")
    t = make_truck(1)
    Trip.objects.create(start="a", end="b", status="plan", driver=d, truck=t)  # complete
    Trip.objects.create(start="c", end="d", status="inpro")  # started: not our concern here
    Trip.objects.create(start="e", end="f", status="can")
    res = admin_client.get(URL)
    assert res.data["attention"] == {"count": 0, "items": []}


def test_attention_list_is_capped_but_count_is_not(admin_client):
    for i in range(ATTENTION_LIMIT + 3):
        Trip.objects.create(start=f"s{i}", end=f"e{i}", status="plan")
    make_truck(9, Truck.TruckStatus.IN_REPAIR)

    attention = admin_client.get(URL).data["attention"]
    assert len(attention["items"]) == ATTENTION_LIMIT
    assert attention["count"] == ATTENTION_LIMIT + 3 + 1
    assert all(item["type"] == "trip" for item in attention["items"])  # trips fill the list first


def test_in_progress_lists_only_started_trips_soonest_arrival_first(admin_client):
    d1, d2 = make_driver("Sam"), make_driver("Priya")
    t1, t2 = make_truck(1), make_truck(2)
    late = Trip.objects.create(start="a", end="b", status="inpro", driver=d1, truck=t1, arrival_time=at(16, 18))
    early = Trip.objects.create(start="c", end="d", status="inpro", driver=d2, truck=t2, arrival_time=at(16, 9))
    nodate = Trip.objects.create(start="e", end="f", status="inpro", arrival_time=None)
    Trip.objects.create(start="g", end="h", status="plan")
    Trip.objects.create(start="i", end="j", status="com")

    rows = admin_client.get(URL).data["in_progress"]
    assert [r["id"] for r in rows] == [early.id, late.id, nodate.id]
    assert rows[0]["driver_name"] == "Priya"
    assert rows[0]["truck_vin"] == t2.vin
    assert rows[2]["driver_name"] is None


def test_dashboard_uses_few_queries(admin_client, django_assert_max_num_queries):
    for i in range(15):
        d, t = make_driver(f"d{i}"), make_truck(i + 1)
        Trip.objects.create(start=f"s{i}", end=f"e{i}", status="inpro", driver=d, truck=t)
        Trip.objects.create(start=f"p{i}", end=f"q{i}", status="plan")
    with django_assert_max_num_queries(10):  # auth/session queries included
        assert admin_client.get(URL).status_code == 200