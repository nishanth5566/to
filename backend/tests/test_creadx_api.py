"""CreadX backend API tests - covers destinations, agents, places, bookings."""
import os
import pytest
import requests

BASE_URL = os.environ.get('EXPO_PUBLIC_BACKEND_URL', 'https://vibrant-india-tours-1.preview.emergentagent.com').rstrip('/')
API = f"{BASE_URL}/api"


@pytest.fixture(scope="module")
def client():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


# ---------- destinations ----------
class TestDestinations:
    def test_list_returns_10_destinations(self, client):
        r = client.get(f"{API}/destinations", timeout=15)
        assert r.status_code == 200, r.text
        data = r.json()
        assert isinstance(data, list)
        assert len(data) == 10, f"expected 10 got {len(data)}"
        # required fields
        d = data[0]
        for k in ["id", "title", "location", "region", "description", "long_description",
                  "price", "rating", "image", "images", "category", "duration",
                  "highlights", "trending", "recommended"]:
            assert k in d, f"missing {k}"
        # no mongo _id leaks
        assert "_id" not in d

    def test_filter_adventure(self, client):
        r = client.get(f"{API}/destinations", params={"category": "Adventure"}, timeout=15)
        assert r.status_code == 200
        data = r.json()
        assert len(data) > 0
        assert all(d["category"] == "Adventure" for d in data)

    def test_filter_recommended_true(self, client):
        r = client.get(f"{API}/destinations", params={"recommended": "true"}, timeout=15)
        assert r.status_code == 200
        data = r.json()
        assert len(data) > 0
        assert all(d["recommended"] is True for d in data)

    def test_filter_trending_true(self, client):
        r = client.get(f"{API}/destinations", params={"trending": "true"}, timeout=15)
        assert r.status_code == 200
        data = r.json()
        assert len(data) > 0
        assert all(d["trending"] is True for d in data)

    def test_filter_all_returns_all(self, client):
        r = client.get(f"{API}/destinations", params={"category": "All"}, timeout=15)
        assert r.status_code == 200
        assert len(r.json()) == 10

    def test_get_single_destination(self, client):
        lst = client.get(f"{API}/destinations", timeout=15).json()
        dest_id = lst[0]["id"]
        r = client.get(f"{API}/destinations/{dest_id}", timeout=15)
        assert r.status_code == 200
        d = r.json()
        assert d["id"] == dest_id
        assert "_id" not in d

    def test_get_invalid_destination_404(self, client):
        r = client.get(f"{API}/destinations/nope-{os.urandom(4).hex()}", timeout=15)
        assert r.status_code == 404


# ---------- agents ----------
class TestAgents:
    def test_list_returns_6_agents(self, client):
        r = client.get(f"{API}/agents", timeout=15)
        assert r.status_code == 200
        data = r.json()
        assert len(data) == 6
        assert "_id" not in data[0]
        for k in ["id", "name", "rating", "distance", "specialty",
                  "languages", "avatar", "bio", "phone", "categories", "verified"]:
            assert k in data[0]

    def test_filter_agent_category(self, client):
        r = client.get(f"{API}/agents", params={"category": "Adventure"}, timeout=15)
        assert r.status_code == 200
        data = r.json()
        assert len(data) > 0
        for a in data:
            assert "Adventure" in a["categories"]


# ---------- places ----------
class TestPlaces:
    def test_list_returns_5_places(self, client):
        r = client.get(f"{API}/places", timeout=15)
        assert r.status_code == 200
        data = r.json()
        assert len(data) == 5
        assert "_id" not in data[0]
        for k in ["id", "title", "location", "description", "image",
                  "agent_name", "agent_role", "likes", "comments"]:
            assert k in data[0]

    def test_like_increments_counter(self, client):
        places = client.get(f"{API}/places", timeout=15).json()
        pid = places[0]["id"]
        before = places[0]["likes"]
        r = client.post(f"{API}/places/{pid}/like", timeout=15)
        assert r.status_code == 200
        body = r.json()
        assert body["likes"] == before + 1
        # second increment
        r2 = client.post(f"{API}/places/{pid}/like", timeout=15)
        assert r2.json()["likes"] == before + 2

    def test_like_invalid_place_404(self, client):
        r = client.post(f"{API}/places/does-not-exist/like", timeout=15)
        assert r.status_code == 404


# ---------- bookings ----------
class TestBookings:
    def test_list_bookings_has_seeded_statuses(self, client):
        r = client.get(f"{API}/bookings", timeout=15)
        assert r.status_code == 200
        data = r.json()
        assert len(data) >= 3
        assert "_id" not in data[0]
        statuses = {b["status"] for b in data}
        for s in ["Confirmed", "Pending", "Completed"]:
            assert s in statuses, f"missing seeded status {s}"

    def test_create_booking(self, client):
        dests = client.get(f"{API}/destinations", timeout=15).json()
        dest = dests[0]
        payload = {
            "destination_id": dest["id"],
            "start_date": "Jun 01, 2026",
            "end_date": "Jun 05, 2026",
            "travelers": 3,
        }
        r = client.post(f"{API}/bookings", json=payload, timeout=15)
        assert r.status_code == 200, r.text
        b = r.json()
        assert b["status"] == "Pending"
        assert b["total_price"] == dest["price"] * 3
        assert b["destination_id"] == dest["id"]
        assert b["destination_title"] == dest["title"]
        assert b["travelers"] == 3
        assert "_id" not in b
        # verify persistence
        listing = client.get(f"{API}/bookings", timeout=15).json()
        assert any(x["id"] == b["id"] for x in listing)

    def test_create_booking_invalid_destination_404(self, client):
        r = client.post(f"{API}/bookings", json={
            "destination_id": "nonexistent-id",
            "start_date": "Jun 01, 2026",
            "end_date": "Jun 05, 2026",
            "travelers": 2,
        }, timeout=15)
        assert r.status_code == 404
