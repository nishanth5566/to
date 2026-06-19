"""CreadX v3 features tests - wishlists + gallery attribution."""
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


@pytest.fixture(scope="module")
def destinations(client):
    r = client.get(f"{API}/destinations", timeout=15)
    assert r.status_code == 200
    return r.json()


# ---------- destinations gallery field ----------
class TestDestinationGallery:
    def test_each_destination_has_gallery_with_url_and_by(self, destinations):
        assert len(destinations) >= 10
        for d in destinations:
            assert "gallery" in d, f"{d['title']} missing gallery"
            assert isinstance(d["gallery"], list)
            assert len(d["gallery"]) >= 3, f"{d['title']} has {len(d['gallery'])} gallery items"
            for item in d["gallery"]:
                assert "url" in item and isinstance(item["url"], str) and item["url"].startswith("http")
                assert "by" in item and isinstance(item["by"], str) and len(item["by"]) > 0

    def test_first_gallery_image_matches_image_field(self, destinations):
        for d in destinations:
            if d.get("gallery"):
                assert d["gallery"][0]["url"] == d["image"], (
                    f"{d['title']} image != gallery[0].url"
                )

    def test_no_mongo_id_in_destinations(self, destinations):
        for d in destinations:
            assert "_id" not in d


# ---------- wishlists ----------
class TestWishlists:
    def test_create_wishlist_happy_path(self, client, destinations):
        ids = [destinations[0]["id"], destinations[1]["id"]]
        r = client.post(f"{API}/wishlists", json={"destination_ids": ids, "name": "TEST_wl"}, timeout=15)
        assert r.status_code == 200, r.text
        wl = r.json()
        assert "_id" not in wl
        assert "id" in wl and isinstance(wl["id"], str)
        assert 6 <= len(wl["id"]) <= 10, f"id len={len(wl['id'])}"
        assert wl["destination_ids"] == ids
        assert wl["name"] == "TEST_wl"
        assert "created_at" in wl

    def test_create_wishlist_default_name(self, client, destinations):
        ids = [destinations[0]["id"]]
        r = client.post(f"{API}/wishlists", json={"destination_ids": ids}, timeout=15)
        assert r.status_code == 200
        assert r.json()["name"] == "My CreadX wishlist"

    def test_create_wishlist_empty_returns_400(self, client):
        r = client.post(f"{API}/wishlists", json={"destination_ids": []}, timeout=15)
        assert r.status_code == 400

    def test_create_wishlist_only_unknown_returns_404(self, client):
        r = client.post(f"{API}/wishlists", json={"destination_ids": ["no-such-1", "no-such-2"]}, timeout=15)
        assert r.status_code == 404

    def test_get_wishlist_preserves_order_and_returns_full_destinations(self, client, destinations):
        # reverse-order id list to actually exercise ordering
        ids = [destinations[2]["id"], destinations[0]["id"], destinations[1]["id"]]
        wl = client.post(f"{API}/wishlists", json={"destination_ids": ids, "name": "TEST_order"}, timeout=15).json()
        r = client.get(f"{API}/wishlists/{wl['id']}", timeout=15)
        assert r.status_code == 200
        view = r.json()
        assert "_id" not in view
        assert view["id"] == wl["id"]
        assert view["name"] == "TEST_order"
        assert "created_at" in view
        assert isinstance(view["destinations"], list)
        assert [d["id"] for d in view["destinations"]] == ids
        # Each is a full Destination
        d0 = view["destinations"][0]
        for key in ("id", "title", "location", "price", "image", "gallery", "region"):
            assert key in d0
            assert "_id" not in d0

    def test_get_wishlist_unknown_returns_404(self, client):
        r = client.get(f"{API}/wishlists/zz_no_such", timeout=15)
        assert r.status_code == 404
