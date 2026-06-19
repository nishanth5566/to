"""CreadX v2 features tests - reviews, images migration, place metadata."""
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


# ---------- destination images migration ----------
class TestDestinationImagesMigration:
    def test_all_destinations_have_images_array(self, client):
        r = client.get(f"{API}/destinations", timeout=15)
        assert r.status_code == 200
        data = r.json()
        assert len(data) == 10
        for d in data:
            assert "images" in d
            assert isinstance(d["images"], list)
            assert len(d["images"]) >= 1, f"{d['title']} has empty images"

    def test_most_destinations_have_three_plus_images(self, client):
        data = client.get(f"{API}/destinations", timeout=15).json()
        with_three = [d for d in data if len(d["images"]) >= 3]
        # Migration should bring most to >=3 (some titles share extras only when mapped)
        assert len(with_three) >= len(data) // 2, (
            f"only {len(with_three)}/{len(data)} have >=3 images"
        )

    def test_kerala_backwaters_has_three_plus_images(self, client):
        data = client.get(f"{API}/destinations", timeout=15).json()
        kerala = next((d for d in data if "Kerala" in d["title"]), None)
        assert kerala is not None
        assert len(kerala["images"]) >= 3, f"Kerala has {len(kerala['images'])} images"


# ---------- places region/vibe/price_band ----------
class TestPlaceMetadata:
    def test_places_have_region_vibe_price_band(self, client):
        r = client.get(f"{API}/places", timeout=15)
        assert r.status_code == 200
        data = r.json()
        assert len(data) >= 5
        for p in data:
            assert "region" in p and p["region"] in ("south", "northeast", "other")
            assert "vibe" in p and isinstance(p["vibe"], str) and len(p["vibe"]) > 0
            assert "price_band" in p and p["price_band"] in ("budget", "mid", "premium")


# ---------- reviews ----------
class TestReviews:
    def test_get_reviews_empty_for_unknown_destination(self, client):
        r = client.get(f"{API}/destinations/no-such-dest-xyz/reviews", timeout=15)
        assert r.status_code == 200
        assert r.json() == []

    def test_create_review_for_completed_booking(self, client):
        # Find a Completed booking that has NOT been reviewed yet
        bookings = client.get(f"{API}/bookings", timeout=15).json()
        completed = [b for b in bookings if b["status"] == "Completed" and not b.get("reviewed")]
        if not completed:
            # Need to seed-on-demand by creating + manually flipping is not allowed;
            # if all completed bookings are already reviewed, skip but record.
            pytest.skip("All Completed bookings already reviewed; rerun after seed reset.")
        booking = completed[0]
        payload = {
            "destination_id": booking["destination_id"],
            "booking_id": booking["id"],
            "rating": 5,
            "text": "TEST_review excellent experience",
            "traveler_name": "TEST_user",
        }
        r = client.post(f"{API}/reviews", json=payload, timeout=15)
        assert r.status_code == 200, r.text
        rv = r.json()
        assert rv["rating"] == 5
        assert rv["booking_id"] == booking["id"]
        assert rv["destination_id"] == booking["destination_id"]
        assert rv["text"] == payload["text"]
        assert "_id" not in rv
        # Verify reviews list now includes it
        listing = client.get(f"{API}/destinations/{booking['destination_id']}/reviews", timeout=15).json()
        assert any(x["id"] == rv["id"] for x in listing)
        # Verify booking flipped to reviewed=True
        bookings2 = client.get(f"{API}/bookings", timeout=15).json()
        updated = next(b for b in bookings2 if b["id"] == booking["id"])
        assert updated["reviewed"] is True

    def test_create_review_duplicate_returns_400(self, client):
        # Find a booking that already has a review (reviewed: True) and re-post
        bookings = client.get(f"{API}/bookings", timeout=15).json()
        reviewed = [b for b in bookings if b.get("reviewed")]
        if not reviewed:
            pytest.skip("No reviewed booking yet to test duplicate rejection.")
        b = reviewed[0]
        r = client.post(f"{API}/reviews", json={
            "destination_id": b["destination_id"],
            "booking_id": b["id"],
            "rating": 4,
            "text": "TEST_dup",
        }, timeout=15)
        assert r.status_code == 400, r.text

    def test_create_review_invalid_rating_low(self, client):
        bookings = client.get(f"{API}/bookings", timeout=15).json()
        assert bookings
        b = bookings[0]
        r = client.post(f"{API}/reviews", json={
            "destination_id": b["destination_id"],
            "booking_id": b["id"],
            "rating": 0,
            "text": "TEST_bad",
        }, timeout=15)
        assert r.status_code == 400

    def test_create_review_invalid_rating_high(self, client):
        bookings = client.get(f"{API}/bookings", timeout=15).json()
        b = bookings[0]
        r = client.post(f"{API}/reviews", json={
            "destination_id": b["destination_id"],
            "booking_id": b["id"],
            "rating": 6,
            "text": "TEST_bad",
        }, timeout=15)
        assert r.status_code == 400

    def test_create_review_invalid_booking_404(self, client):
        r = client.post(f"{API}/reviews", json={
            "destination_id": "any",
            "booking_id": "does-not-exist-xyz",
            "rating": 4,
            "text": "TEST_bad_booking",
        }, timeout=15)
        assert r.status_code == 404
