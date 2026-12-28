from core.models import Truck


def make_trucks(n):
    Truck.objects.bulk_create([Truck(vin=f"V{i:016d}") for i in range(n)])


def test_default_page_size_is_unchanged(admin_client):
    make_trucks(15)
    res = admin_client.get("/api/trucks/")
    assert res.status_code == 200
    assert res.data["count"] == 15
    assert len(res.data["results"]) == 10


def test_client_can_ask_for_a_bigger_page(admin_client):
    make_trucks(15)
    res = admin_client.get("/api/trucks/?page_size=50")
    assert len(res.data["results"]) == 15
    assert res.data["next"] is None


def test_client_can_ask_for_a_smaller_page(admin_client):
    make_trucks(15)
    res = admin_client.get("/api/trucks/?page_size=2")
    assert len(res.data["results"]) == 2
    assert res.data["count"] == 15


def test_page_size_is_capped(admin_client):
    make_trucks(105)
    res = admin_client.get("/api/trucks/?page_size=500")
    assert res.status_code == 200
    assert len(res.data["results"]) == 100


def test_bad_page_size_falls_back_to_default(admin_client):
    make_trucks(15)
    res = admin_client.get("/api/trucks/?page_size=abc")
    assert res.status_code == 200
    assert len(res.data["results"]) == 10