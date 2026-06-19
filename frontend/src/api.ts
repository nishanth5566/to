const BASE = process.env.EXPO_PUBLIC_BACKEND_URL;

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}/api${path}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...(init?.headers || {}) },
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`API ${res.status}: ${text}`);
  }
  return res.json();
}

export interface Destination {
  id: string;
  title: string;
  location: string;
  region: string;
  description: string;
  long_description: string;
  price: number;
  rating: number;
  image: string;
  images: string[];
  gallery: { url: string; by: string }[];
  category: string;
  duration: string;
  highlights: string[];
  trending: boolean;
  recommended: boolean;
}

export interface Agent {
  id: string;
  name: string;
  rating: number;
  distance: number;
  specialty: string;
  languages: string[];
  avatar: string;
  bio: string;
  phone: string;
  categories: string[];
  verified: boolean;
}

export interface Place {
  id: string;
  title: string;
  location: string;
  description: string;
  image: string;
  agent_name: string;
  agent_role: string;
  likes: number;
  comments: number;
  region: string;
  vibe: string;
  price_band: string;
}

export interface Booking {
  id: string;
  destination_id: string;
  destination_title: string;
  location: string;
  start_date: string;
  end_date: string;
  travelers: number;
  total_price: number;
  status: 'Confirmed' | 'Pending' | 'Completed';
  reviewed?: boolean;
  created_at: string;
}

export interface Review {
  id: string;
  destination_id: string;
  booking_id: string;
  rating: number;
  text: string;
  traveler_name: string;
  created_at: string;
}

export const api = {
  destinations: (params?: { category?: string; trending?: boolean; recommended?: boolean }) => {
    const q = new URLSearchParams();
    if (params?.category && params.category !== 'All') q.set('category', params.category);
    if (params?.trending !== undefined) q.set('trending', String(params.trending));
    if (params?.recommended !== undefined) q.set('recommended', String(params.recommended));
    const qs = q.toString();
    return request<Destination[]>(`/destinations${qs ? '?' + qs : ''}`);
  },
  destination: (id: string) => request<Destination>(`/destinations/${id}`),
  destinationReviews: (id: string) => request<Review[]>(`/destinations/${id}/reviews`),
  createReview: (body: { destination_id: string; booking_id: string; rating: number; text: string; traveler_name?: string }) =>
    request<Review>('/reviews', { method: 'POST', body: JSON.stringify(body) }),
  agents: (params?: { category?: string }) => {
    const q = new URLSearchParams();
    if (params?.category && params.category !== 'All') q.set('category', params.category);
    const qs = q.toString();
    return request<Agent[]>(`/agents${qs ? '?' + qs : ''}`);
  },
  places: () => request<Place[]>('/places'),
  likePlace: (id: string) => request<{ likes: number }>(`/places/${id}/like`, { method: 'POST' }),
  bookings: () => request<Booking[]>('/bookings'),
  createBooking: (body: { destination_id: string; start_date: string; end_date: string; travelers: number }) =>
    request<Booking>('/bookings', { method: 'POST', body: JSON.stringify(body) }),
  createWishlist: (body: { destination_ids: string[]; name?: string }) =>
    request<{ id: string; name: string; destination_ids: string[]; created_at: string }>('/wishlists', { method: 'POST', body: JSON.stringify(body) }),
  wishlist: (id: string) =>
    request<{ id: string; name: string; destinations: Destination[]; created_at: string }>(`/wishlists/${id}`),
};
