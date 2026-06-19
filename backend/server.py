from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional
import uuid
from datetime import datetime, timezone


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")


# ============== MODELS ==============
class Destination(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    location: str
    region: str  # "south" | "northeast"
    description: str
    long_description: str
    price: int
    rating: float
    image: str
    images: List[str] = []
    gallery: List[dict] = []  # [{url, by}] curated per-image attribution
    category: str  # "Family Packages" | "Weekend Getaways" | "Honeymoon" | "Adventure"
    duration: str  # e.g. "5 Days / 4 Nights"
    highlights: List[str] = []
    trending: bool = False
    recommended: bool = False


class Agent(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    rating: float
    distance: float  # in km
    specialty: str
    languages: List[str]
    avatar: str
    bio: str
    phone: str
    categories: List[str] = []  # ["Family", "Adventure", "Luxury"]
    verified: bool = True


class Place(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    location: str
    description: str
    image: str
    agent_name: str
    agent_role: str
    likes: int
    comments: int
    region: str = "south"  # south | northeast | other
    vibe: str = "Family Packages"
    price_band: str = "mid"  # budget | mid | premium


class Review(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    destination_id: str
    booking_id: str
    rating: int
    text: str
    traveler_name: str = "Traveler"
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


class ReviewCreate(BaseModel):
    destination_id: str
    booking_id: str
    rating: int
    text: str
    traveler_name: Optional[str] = "Traveler"


class Wishlist(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4())[:8])
    name: str = "My CreadX wishlist"
    destination_ids: List[str]
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


class WishlistCreate(BaseModel):
    destination_ids: List[str]
    name: Optional[str] = "My CreadX wishlist"


class WishlistView(BaseModel):
    id: str
    name: str
    destinations: List[Destination]
    created_at: str


class Booking(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    destination_id: str
    destination_title: str
    location: str
    start_date: str
    end_date: str
    travelers: int
    total_price: int
    status: str  # "Confirmed" | "Pending" | "Completed"
    reviewed: bool = False
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


class BookingCreate(BaseModel):
    destination_id: str
    start_date: str
    end_date: str
    travelers: int


# ============== SEED DATA ==============
SEED_DESTINATIONS = [
    {
        "title": "Kerala Backwaters",
        "location": "Alleppey, Kerala",
        "region": "south",
        "description": "Serene houseboat stay with family-friendly activities",
        "long_description": "Drift through palm-fringed canals on a traditional kettuvallam houseboat. Wake to mist over still waters, feast on banana-leaf meals, and watch fishermen at sunset.",
        "price": 24999,
        "rating": 4.8,
        "image": "https://images.pexels.com/photos/34489429/pexels-photo-34489429.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
        "images": [
            "https://images.pexels.com/photos/34489429/pexels-photo-34489429.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
            "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1200&q=80",
        ],
        "category": "Family Packages",
        "duration": "5 Days / 4 Nights",
        "highlights": ["Private houseboat cruise", "Ayurvedic spa session", "Kathakali performance", "Village walks"],
        "trending": True,
        "recommended": True,
    },
    {
        "title": "Munnar Tea Trails",
        "location": "Munnar, Kerala",
        "region": "south",
        "description": "Walk through emerald tea estates wrapped in cloud",
        "long_description": "High in the Western Ghats, rolling carpets of tea spill into misty valleys. Sip first-flush brews, meet pickers, and trail to Anamudi peak.",
        "price": 18999,
        "rating": 4.7,
        "image": "https://images.pexels.com/photos/35994958/pexels-photo-35994958.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
        "images": ["https://images.pexels.com/photos/35994958/pexels-photo-35994958.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940"],
        "category": "Weekend Getaways",
        "duration": "3 Days / 2 Nights",
        "highlights": ["Tea factory tour", "Sunrise at Top Station", "Plantation homestay", "Spice garden visit"],
        "trending": True,
        "recommended": True,
    },
    {
        "title": "Meghalaya Living Roots",
        "location": "Cherrapunji, Meghalaya",
        "region": "northeast",
        "description": "Trek to ancient living root bridges in cloud forests",
        "long_description": "In the wettest place on Earth, Khasi villagers train fig roots across rivers for generations. A surreal trek into emerald canyons and turquoise pools.",
        "price": 32500,
        "rating": 4.9,
        "image": "https://images.pexels.com/photos/10101268/pexels-photo-10101268.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
        "images": ["https://images.pexels.com/photos/10101268/pexels-photo-10101268.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940"],
        "category": "Adventure",
        "duration": "6 Days / 5 Nights",
        "highlights": ["Double-decker root bridge trek", "Mawlynnong cleanest village", "Dawki turquoise river", "Khasi homestay"],
        "trending": True,
        "recommended": True,
    },
    {
        "title": "Hampi Boulder Country",
        "location": "Hampi, Karnataka",
        "region": "south",
        "description": "Wander through a 14th-century empire of ruins and boulders",
        "long_description": "Sunset over Matanga Hill paints granite boulders gold. Vijayanagara temples whisper across the Tungabhadra river. Slow mornings, coracle rides, and hidden frescoes.",
        "price": 16800,
        "rating": 4.6,
        "image": "https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=1200&q=80",
        "images": ["https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=1200&q=80"],
        "category": "Adventure",
        "duration": "4 Days / 3 Nights",
        "highlights": ["Sunset at Matanga Hill", "Coracle ride", "Vittala Temple", "Boulder cycling"],
        "trending": False,
        "recommended": True,
    },
    {
        "title": "Nagaland Hornbill Festival",
        "location": "Kohima, Nagaland",
        "region": "northeast",
        "description": "Tribal warriors, war dances, bamboo and bonfires",
        "long_description": "Sixteen Naga tribes converge at Kisama Heritage Village. Feast on smoked pork, sip rice beer, and witness fierce dances under hornbill-feather headdresses.",
        "price": 38500,
        "rating": 4.9,
        "image": "https://images.unsplash.com/photo-1604608672516-f1b9b1d0c1e6?auto=format&fit=crop&w=1200&q=80",
        "images": ["https://images.unsplash.com/photo-1604608672516-f1b9b1d0c1e6?auto=format&fit=crop&w=1200&q=80"],
        "category": "Adventure",
        "duration": "7 Days / 6 Nights",
        "highlights": ["Hornbill Festival pass", "Khonoma green village", "Dzukou Valley trek", "Tribal homestay"],
        "trending": True,
        "recommended": False,
    },
    {
        "title": "Majuli River Island",
        "location": "Majuli, Assam",
        "region": "northeast",
        "description": "World's largest river island & Vaishnavite monasteries",
        "long_description": "A floating world on the Brahmaputra. Satras hum with bhakti chants, Mishing villagers weave on stilt verandahs, and migratory birds carpet the sandbars.",
        "price": 27500,
        "rating": 4.7,
        "image": "https://images.unsplash.com/photo-1605649487212-47bdab064df7?auto=format&fit=crop&w=1200&q=80",
        "images": ["https://images.unsplash.com/photo-1605649487212-47bdab064df7?auto=format&fit=crop&w=1200&q=80"],
        "category": "Family Packages",
        "duration": "5 Days / 4 Nights",
        "highlights": ["Satra mask-making", "Mishing stilt-village stay", "Bird watching", "River sunset"],
        "trending": False,
        "recommended": True,
    },
    {
        "title": "Madurai Temple Trails",
        "location": "Madurai, Tamil Nadu",
        "region": "south",
        "description": "Living temple city of jasmine, gopurams and music",
        "long_description": "Walk the Meenakshi temple's thousand-pillared halls at dawn. Stitch through flower markets, listen to nadaswaram in courtyards, and feast on banana-leaf thalis.",
        "price": 14500,
        "rating": 4.6,
        "image": "https://images.unsplash.com/photo-1606293459339-aa5d34a7b0e3?auto=format&fit=crop&w=1200&q=80",
        "images": ["https://images.unsplash.com/photo-1606293459339-aa5d34a7b0e3?auto=format&fit=crop&w=1200&q=80"],
        "category": "Honeymoon",
        "duration": "3 Days / 2 Nights",
        "highlights": ["Meenakshi dawn aarti", "Jasmine market walk", "Chettinad cuisine", "Heritage haveli stay"],
        "trending": False,
        "recommended": False,
    },
    {
        "title": "Tawang Monasteries",
        "location": "Tawang, Arunachal Pradesh",
        "region": "northeast",
        "description": "Himalayan monastery perched at 10,000 ft",
        "long_description": "India's largest monastery floats above clouds at the Tibetan border. Sela Pass glaciers, war memorials, and the Monpa people's yak-butter chai stories.",
        "price": 42000,
        "rating": 4.8,
        "image": "https://images.unsplash.com/photo-1605649487212-47bdab064df7?auto=format&fit=crop&w=1200&q=80",
        "images": ["https://images.unsplash.com/photo-1605649487212-47bdab064df7?auto=format&fit=crop&w=1200&q=80"],
        "category": "Honeymoon",
        "duration": "8 Days / 7 Nights",
        "highlights": ["Tawang Monastery", "Sela Pass", "Bumla Border", "Monpa village stay"],
        "trending": True,
        "recommended": False,
    },
    {
        "title": "Goa Beach Retreat",
        "location": "South Goa",
        "region": "south",
        "description": "Palm-shaded coves, Portuguese villas and slow days",
        "long_description": "Skip the crowded north. Palolem, Patnem, and Agonda quiet you down. Hammocks, beach shacks, and the cleanest sunsets on the western coast.",
        "price": 15999,
        "rating": 4.5,
        "image": "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1200&q=80",
        "images": ["https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1200&q=80"],
        "category": "Weekend Getaways",
        "duration": "4 Days / 3 Nights",
        "highlights": ["Palolem beach stay", "Dolphin spotting", "Portuguese heritage walk", "Spice plantation lunch"],
        "trending": True,
        "recommended": False,
    },
    {
        "title": "Coorg Coffee Country",
        "location": "Coorg, Karnataka",
        "region": "south",
        "description": "Mist-soaked coffee estates and Kodava traditions",
        "long_description": "Scotland of India. Walk between Arabica trees, sip estate-roasted brews, hike to Tadiandamol, and eat pandi curry with akki roti at a Kodava home.",
        "price": 19500,
        "rating": 4.7,
        "image": "https://images.unsplash.com/photo-1559827260-dc66d52bef19?auto=format&fit=crop&w=1200&q=80",
        "images": ["https://images.unsplash.com/photo-1559827260-dc66d52bef19?auto=format&fit=crop&w=1200&q=80"],
        "category": "Honeymoon",
        "duration": "4 Days / 3 Nights",
        "highlights": ["Coffee estate stay", "Abbey Falls", "Tadiandamol trek", "Kodava feast"],
        "trending": False,
        "recommended": True,
    },
]

SEED_AGENTS = [
    {
        "name": "Rajesh Kumar",
        "rating": 4.9,
        "distance": 1.2,
        "specialty": "Family Packages",
        "languages": ["Hindi", "English"],
        "avatar": "https://images.unsplash.com/photo-1524081081171-7960da1de373?auto=format&fit=crop&w=400&q=80",
        "bio": "15 years curating family-friendly trips across South India. Known for handpicked homestays and zero-rush itineraries.",
        "phone": "+91 98765 43210",
        "categories": ["Family"],
    },
    {
        "name": "Priya Sharma",
        "rating": 4.8,
        "distance": 2.5,
        "specialty": "Honeymoon & Luxury",
        "languages": ["Hindi", "English", "Tamil"],
        "avatar": "https://images.pexels.com/photos/3838895/pexels-photo-3838895.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
        "bio": "Boutique luxury specialist. Crafts intimate retreats in Coorg, Munnar, and Andamans for couples seeking the slow life.",
        "phone": "+91 99887 65432",
        "categories": ["Luxury"],
    },
    {
        "name": "Mohammed Ali",
        "rating": 4.7,
        "distance": 3.1,
        "specialty": "Adventure & Trekking",
        "languages": ["Hindi", "English", "Urdu"],
        "avatar": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80",
        "bio": "Certified mountain guide. Has led 200+ treks through Western Ghats, Sahyadris, and Eastern Himalayas.",
        "phone": "+91 97654 32109",
        "categories": ["Adventure"],
    },
    {
        "name": "Lalrinawmi Hmar",
        "rating": 4.9,
        "distance": 4.7,
        "specialty": "North East Cultural Tours",
        "languages": ["English", "Hindi", "Mizo"],
        "avatar": "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80",
        "bio": "Mizoram-born storyteller. Connects travelers with tribal villages, weavers, and festival hosts across the seven sisters.",
        "phone": "+91 98123 45678",
        "categories": ["Adventure", "Family"],
    },
    {
        "name": "Anjali Menon",
        "rating": 4.8,
        "distance": 5.4,
        "specialty": "Kerala Backwaters & Ayurveda",
        "languages": ["English", "Malayalam", "Hindi"],
        "avatar": "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=400&q=80",
        "bio": "Born on a houseboat in Alleppey. Curates authentic backwater stays and verified Ayurvedic wellness retreats.",
        "phone": "+91 96543 21098",
        "categories": ["Family", "Luxury"],
    },
    {
        "name": "Tenzing Norbu",
        "rating": 4.9,
        "distance": 6.8,
        "specialty": "Himalayan Monasteries",
        "languages": ["English", "Hindi", "Bhutia"],
        "avatar": "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&w=400&q=80",
        "bio": "Former monk turned guide. Curates monastery stays and high-altitude treks in Arunachal and Sikkim.",
        "phone": "+91 95432 10987",
        "categories": ["Adventure", "Luxury"],
    },
]

SEED_PLACES = [
    {
        "title": "Jaipur City Palace",
        "location": "Jaipur, Rajasthan",
        "description": "Stunning architecture and vibrant history. A must-visit for every family exploring Rajasthan.",
        "image": "https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=1200&q=80",
        "agent_name": "Ramesh K.",
        "agent_role": "Local Agent",
        "likes": 142,
        "comments": 28,
        "region": "other",
        "vibe": "Family Packages",
        "price_band": "mid",
    },
    {
        "title": "Alleppey Backwater Sunset",
        "location": "Alleppey, Kerala",
        "description": "Golden hour on a kettuvallam. Coconut palms, still water, and the call of a hidden kingfisher.",
        "image": "https://images.pexels.com/photos/34489429/pexels-photo-34489429.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
        "agent_name": "Anjali M.",
        "agent_role": "Local Agent",
        "likes": 308,
        "comments": 54,
        "region": "south",
        "vibe": "Family Packages",
        "price_band": "premium",
    },
    {
        "title": "Living Root Bridge",
        "location": "Nongriat, Meghalaya",
        "description": "Centuries-old roots woven by Khasi families. A 3,000-step trek to reach this emerald cathedral.",
        "image": "https://images.pexels.com/photos/10101268/pexels-photo-10101268.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
        "agent_name": "Lalrinawmi H.",
        "agent_role": "Local Agent",
        "likes": 487,
        "comments": 76,
        "region": "northeast",
        "vibe": "Adventure",
        "price_band": "premium",
    },
    {
        "title": "Hampi Boulders at Dusk",
        "location": "Hampi, Karnataka",
        "description": "Surreal granite landscape painted gold. Climb Matanga Hill before sunset for the view of a lifetime.",
        "image": "https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=1200&q=80",
        "agent_name": "Mohammed A.",
        "agent_role": "Local Agent",
        "likes": 221,
        "comments": 41,
        "region": "south",
        "vibe": "Adventure",
        "price_band": "budget",
    },
    {
        "title": "Hornbill Festival, Kisama",
        "location": "Kohima, Nagaland",
        "description": "Sixteen Naga tribes, one heritage village. The dances begin at dawn — be there before the crowd.",
        "image": "https://images.unsplash.com/photo-1604608672516-f1b9b1d0c1e6?auto=format&fit=crop&w=1200&q=80",
        "agent_name": "Tenzing N.",
        "agent_role": "Local Agent",
        "likes": 392,
        "comments": 67,
        "region": "northeast",
        "vibe": "Adventure",
        "price_band": "premium",
    },
]


@app.on_event("startup")
async def seed_data():
    # Seed destinations
    if await db.destinations.count_documents({}) == 0:
        docs = [Destination(**d).dict() for d in SEED_DESTINATIONS]
        await db.destinations.insert_many(docs)
        logger.info(f"Seeded {len(docs)} destinations")

    if await db.agents.count_documents({}) == 0:
        docs = [Agent(**a).dict() for a in SEED_AGENTS]
        await db.agents.insert_many(docs)
        logger.info(f"Seeded {len(docs)} agents")

    if await db.places.count_documents({}) == 0:
        docs = [Place(**p).dict() for p in SEED_PLACES]
        await db.places.insert_many(docs)
        logger.info(f"Seeded {len(docs)} places")
    else:
        # Migration: backfill region/vibe/price_band on existing places
        for p in SEED_PLACES:
            await db.places.update_one(
                {"title": p["title"]},
                {"$set": {"region": p["region"], "vibe": p["vibe"], "price_band": p["price_band"]}},
            )

    # Migration: refresh destination galleries with curated, agent-attributed images
    curated_galleries = {
        "Kerala Backwaters": [
            ("https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1200&q=80", "Anjali M."),
            ("https://images.pexels.com/photos/34489429/pexels-photo-34489429.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940", "Anjali M."),
            ("https://images.unsplash.com/photo-1609952542600-91fbcc5ad15a?auto=format&fit=crop&w=1200&q=80", "Anjali M."),
            ("https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=1200&q=80", "Anjali M."),
        ],
        "Munnar Tea Trails": [
            ("https://images.pexels.com/photos/35994958/pexels-photo-35994958.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940", "Anjali M."),
            ("https://images.unsplash.com/photo-1582719471384-894fbb16e074?auto=format&fit=crop&w=1200&q=80", "Anjali M."),
            ("https://images.unsplash.com/photo-1576487248805-cf45f6bcc67f?auto=format&fit=crop&w=1200&q=80", "Anjali M."),
        ],
        "Meghalaya Living Roots": [
            ("https://images.pexels.com/photos/10101268/pexels-photo-10101268.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940", "Lalrinawmi H."),
            ("https://images.unsplash.com/photo-1606298855672-3efb63017be8?auto=format&fit=crop&w=1200&q=80", "Lalrinawmi H."),
            ("https://images.unsplash.com/photo-1571401835393-8c5f35328320?auto=format&fit=crop&w=1200&q=80", "Lalrinawmi H."),
        ],
        "Hampi Boulder Country": [
            ("https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=1200&q=80", "Mohammed A."),
            ("https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=1200&q=80", "Mohammed A."),
            ("https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=1200&q=80", "Mohammed A."),
        ],
        "Nagaland Hornbill Festival": [
            ("https://images.unsplash.com/photo-1604608672516-f1b9b1d0c1e6?auto=format&fit=crop&w=1200&q=80", "Tenzing N."),
            ("https://images.unsplash.com/photo-1518002171953-a080ee817e1f?auto=format&fit=crop&w=1200&q=80", "Tenzing N."),
            ("https://images.unsplash.com/photo-1571401835393-8c5f35328320?auto=format&fit=crop&w=1200&q=80", "Tenzing N."),
        ],
        "Majuli River Island": [
            ("https://images.unsplash.com/photo-1605649487212-47bdab064df7?auto=format&fit=crop&w=1200&q=80", "Lalrinawmi H."),
            ("https://images.unsplash.com/photo-1606298855672-3efb63017be8?auto=format&fit=crop&w=1200&q=80", "Lalrinawmi H."),
            ("https://images.unsplash.com/photo-1582719471384-894fbb16e074?auto=format&fit=crop&w=1200&q=80", "Lalrinawmi H."),
        ],
        "Madurai Temple Trails": [
            ("https://images.unsplash.com/photo-1606293459339-aa5d34a7b0e3?auto=format&fit=crop&w=1200&q=80", "Priya S."),
            ("https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=1200&q=80", "Priya S."),
            ("https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=1200&q=80", "Priya S."),
        ],
        "Tawang Monasteries": [
            ("https://images.unsplash.com/photo-1605649487212-47bdab064df7?auto=format&fit=crop&w=1200&q=80", "Tenzing N."),
            ("https://images.unsplash.com/photo-1571401835393-8c5f35328320?auto=format&fit=crop&w=1200&q=80", "Tenzing N."),
            ("https://images.unsplash.com/photo-1606298855672-3efb63017be8?auto=format&fit=crop&w=1200&q=80", "Tenzing N."),
        ],
        "Goa Beach Retreat": [
            ("https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1200&q=80", "Rajesh K."),
            ("https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=1200&q=80", "Rajesh K."),
            ("https://images.unsplash.com/photo-1559827260-dc66d52bef19?auto=format&fit=crop&w=1200&q=80", "Rajesh K."),
        ],
        "Coorg Coffee Country": [
            ("https://images.unsplash.com/photo-1559827260-dc66d52bef19?auto=format&fit=crop&w=1200&q=80", "Priya S."),
            ("https://images.unsplash.com/photo-1576487248805-cf45f6bcc67f?auto=format&fit=crop&w=1200&q=80", "Priya S."),
            ("https://images.unsplash.com/photo-1582719471384-894fbb16e074?auto=format&fit=crop&w=1200&q=80", "Priya S."),
        ],
    }
    async for d in db.destinations.find({}, {"_id": 0, "id": 1, "title": 1}):
        gallery = curated_galleries.get(d["title"])
        if not gallery:
            continue
        images = [url for url, _ in gallery]
        gallery_attr = [{"url": url, "by": by} for url, by in gallery]
        await db.destinations.update_one(
            {"id": d["id"]},
            {"$set": {"image": images[0], "images": images, "gallery": gallery_attr}},
        )

    if await db.bookings.count_documents({}) == 0:
        # Seed a few sample bookings
        dests = await db.destinations.find({}, {"_id": 0}).to_list(20)
        if dests:
            kerala = next((d for d in dests if "Kerala" in d["title"]), dests[0])
            goa = next((d for d in dests if "Goa" in d["title"]), dests[1])
            rajasthan = next((d for d in dests if "Hampi" in d["title"]), dests[2])
            sample = [
                Booking(
                    destination_id=kerala["id"],
                    destination_title=kerala["title"],
                    location=kerala["location"],
                    start_date="Mar 15, 2026",
                    end_date="Mar 19, 2026",
                    travelers=4,
                    total_price=kerala["price"] * 4,
                    status="Confirmed",
                ).dict(),
                Booking(
                    destination_id=goa["id"],
                    destination_title=goa["title"],
                    location=goa["location"],
                    start_date="Apr 22, 2026",
                    end_date="Apr 25, 2026",
                    travelers=3,
                    total_price=goa["price"] * 3,
                    status="Pending",
                ).dict(),
                Booking(
                    destination_id=rajasthan["id"],
                    destination_title="Royal Rajasthan",
                    location="Jaipur, Rajasthan",
                    start_date="Dec 10, 2025",
                    end_date="Dec 14, 2025",
                    travelers=2,
                    total_price=92500,
                    status="Completed",
                ).dict(),
            ]
            await db.bookings.insert_many(sample)
            logger.info(f"Seeded {len(sample)} bookings")


# ============== ROUTES ==============
@api_router.get("/")
async def root():
    return {"message": "CreadX Tourism API"}


@api_router.get("/destinations", response_model=List[Destination])
async def get_destinations(category: Optional[str] = None, trending: Optional[bool] = None, recommended: Optional[bool] = None):
    query = {}
    if category and category != "All":
        query["category"] = category
    if trending is not None:
        query["trending"] = trending
    if recommended is not None:
        query["recommended"] = recommended
    docs = await db.destinations.find(query, {"_id": 0}).to_list(100)
    return [Destination(**d) for d in docs]


@api_router.get("/destinations/{dest_id}", response_model=Destination)
async def get_destination(dest_id: str):
    doc = await db.destinations.find_one({"id": dest_id}, {"_id": 0})
    if not doc:
        raise HTTPException(404, "Destination not found")
    return Destination(**doc)


@api_router.get("/agents", response_model=List[Agent])
async def get_agents(category: Optional[str] = None, language: Optional[str] = None):
    query = {}
    if category and category != "All":
        query["categories"] = category
    if language:
        query["languages"] = language
    docs = await db.agents.find(query, {"_id": 0}).to_list(100)
    return [Agent(**d) for d in docs]


@api_router.get("/places", response_model=List[Place])
async def get_places():
    docs = await db.places.find({}, {"_id": 0}).to_list(100)
    return [Place(**d) for d in docs]


@api_router.post("/places/{place_id}/like")
async def like_place(place_id: str):
    result = await db.places.find_one_and_update(
        {"id": place_id},
        {"$inc": {"likes": 1}},
        return_document=True,
        projection={"_id": 0},
    )
    if not result:
        raise HTTPException(404, "Place not found")
    return {"likes": result["likes"]}


@api_router.get("/bookings", response_model=List[Booking])
async def get_bookings():
    docs = await db.bookings.find({}, {"_id": 0}).sort("created_at", -1).to_list(100)
    return [Booking(**d) for d in docs]


@api_router.post("/bookings", response_model=Booking)
async def create_booking(input: BookingCreate):
    dest = await db.destinations.find_one({"id": input.destination_id}, {"_id": 0})
    if not dest:
        raise HTTPException(404, "Destination not found")
    booking = Booking(
        destination_id=dest["id"],
        destination_title=dest["title"],
        location=dest["location"],
        start_date=input.start_date,
        end_date=input.end_date,
        travelers=input.travelers,
        total_price=dest["price"] * input.travelers,
        status="Pending",
    )
    await db.bookings.insert_one(booking.dict())
    return booking


@api_router.get("/destinations/{dest_id}/reviews", response_model=List[Review])
async def get_destination_reviews(dest_id: str):
    docs = await db.reviews.find({"destination_id": dest_id}, {"_id": 0}).sort("created_at", -1).to_list(100)
    return [Review(**d) for d in docs]


@api_router.post("/reviews", response_model=Review)
async def create_review(input: ReviewCreate):
    if input.rating < 1 or input.rating > 5:
        raise HTTPException(400, "Rating must be 1-5")
    booking = await db.bookings.find_one({"id": input.booking_id}, {"_id": 0})
    if not booking:
        raise HTTPException(404, "Booking not found")
    # avoid duplicate review for the same booking
    existing = await db.reviews.find_one({"booking_id": input.booking_id}, {"_id": 0})
    if existing:
        raise HTTPException(400, "Review already exists for this booking")
    review = Review(
        destination_id=input.destination_id,
        booking_id=input.booking_id,
        rating=input.rating,
        text=input.text,
        traveler_name=input.traveler_name or "Traveler",
    )
    await db.reviews.insert_one(review.dict())
    # mark booking as reviewed
    await db.bookings.update_one({"id": input.booking_id}, {"$set": {"reviewed": True}})
    return review


@api_router.post("/wishlists", response_model=Wishlist)
async def create_wishlist(input: WishlistCreate):
    if not input.destination_ids:
        raise HTTPException(400, "At least one destination required")
    # Validate destinations exist
    count = await db.destinations.count_documents({"id": {"$in": input.destination_ids}})
    if count == 0:
        raise HTTPException(404, "No valid destinations in list")
    wl = Wishlist(destination_ids=input.destination_ids, name=input.name or "My CreadX wishlist")
    await db.wishlists.insert_one(wl.dict())
    return wl


@api_router.get("/wishlists/{wid}", response_model=WishlistView)
async def get_wishlist(wid: str):
    wl = await db.wishlists.find_one({"id": wid}, {"_id": 0})
    if not wl:
        raise HTTPException(404, "Wishlist not found")
    dests = await db.destinations.find({"id": {"$in": wl["destination_ids"]}}, {"_id": 0}).to_list(50)
    # Preserve order of destination_ids
    by_id = {d["id"]: d for d in dests}
    ordered = [by_id[i] for i in wl["destination_ids"] if i in by_id]
    return WishlistView(id=wl["id"], name=wl["name"], destinations=[Destination(**d) for d in ordered], created_at=wl["created_at"])


app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
