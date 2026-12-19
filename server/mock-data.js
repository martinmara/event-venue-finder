const photo = (id, width = 1000) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=85`;

export const demoVenues = [
  {
    id: 1, slug: 'the-glasshouse', name: 'The Glasshouse', city: 'Brooklyn', region: 'New York',
    venueType: 'Garden & greenhouse', capacity: 120, startingPrice: 2800,
    description: 'A light-filled greenhouse with a private garden, made for long dinners and joyful celebrations.',
    imageUrl: photo('photo-1519167758481-83f550bb49b3'),
  },
  {
    id: 2, slug: 'cedar-and-stone', name: 'Cedar & Stone', city: 'Hudson Valley', region: 'New York',
    venueType: 'Barn & estate', capacity: 180, startingPrice: 4200,
    description: 'An easygoing farmhouse estate with a big timber hall, rolling lawns, and room to make the day your own.',
    imageUrl: photo('photo-1511795409834-ef04bbd61622'),
  },
  {
    id: 3, slug: 'little-owl-loft', name: 'Little Owl Loft', city: 'Brooklyn', region: 'New York',
    venueType: 'Loft & studio', capacity: 70, startingPrice: 1600,
    description: 'A warm, brick-walled loft with a rooftop terrace for small weddings, launch parties, and everything in between.',
    imageUrl: photo('photo-1464366400600-7168b8af9bc3'),
  },
  {
    id: 4, slug: 'shoreline-house', name: 'Shoreline House', city: 'Montauk', region: 'New York',
    venueType: 'Coastal & outdoor', capacity: 100, startingPrice: 3500,
    description: 'A relaxed coastal home with a lawn that opens onto the dunes, ready for a sunset celebration.',
    imageUrl: photo('photo-1519225421980-715cb0215aed'),
  },
];

export const demoEvents = [
  {
    id: 1, slug: 'sounds-of-spring', title: 'Sounds of Spring', titleEn: '', eventDate: '2027-03-21', startTime: '20:00',
    venueId: 3, venueName: 'Little Owl Loft', city: 'Brooklyn', category: 'Music',
    description: 'A live music night with local artists, an intimate room, and a late set on the rooftop. This sample event shows how the event calendar works.',
    descriptionEn: '', imageUrl: photo('photo-1501386761578-eac5c94b800a'), status: 'published', sampleData: true,
  },
  {
    id: 2, slug: 'cedar-and-stone-sessions', title: 'Cedar & Stone Sessions', titleEn: '', eventDate: '2027-04-17', startTime: '19:00',
    venueId: 2, venueName: 'Cedar & Stone', city: 'Hudson Valley', category: 'Culture',
    description: 'An evening of acoustic sets, shared plates, and warm lights in a timber hall surrounded by rolling hills.',
    descriptionEn: '', imageUrl: photo('photo-1514525253161-7a46d19cd819'), status: 'published', sampleData: true,
  },
  {
    id: 3, slug: 'jazz-by-the-water', title: 'Jazz by the Water', titleEn: '', eventDate: '2027-05-08', startTime: '20:30',
    venueId: 4, venueName: 'Shoreline House', city: 'Montauk', category: 'Music',
    description: 'A relaxed sunset set by the dunes with a small jazz ensemble, outdoor seating, and a clear view of the water.',
    descriptionEn: '', imageUrl: photo('photo-1516280440614-37939bbacd81'), status: 'published', sampleData: true,
  },
];

export const demoTicketListings = [
  { id: 1, eventId: 1, sellerName: 'Jamie', sellerEmail: 'jamie@example.test', sellerPhone: '', ticketType: 'VIP', section: 'Row 2', quantity: 2, price: 85, currency: 'USD', notes: 'Seats are together. Mobile transfer available.', status: 'active', createdAt: new Date().toISOString(), sampleData: true },
];

let nextDemoEventId = 4;
let nextDemoTicketId = 2;

export function addDemoEvent(event) {
  const saved = { ...event, id: nextDemoEventId++, sampleData: true };
  demoEvents.unshift(saved);
  return saved;
}

let nextDemoVenueId = 5;
export function addDemoVenue(venue) {
  const nextAvailableId = Math.max(nextDemoVenueId, ...demoVenues.map((item) => Number(item.id) + 1));
  const saved = { ...venue, id: nextAvailableId, isSample: true };
  nextDemoVenueId = nextAvailableId + 1;
  demoVenues.push(saved);
  demoAvailability.set(saved.id, new Map());
  return saved;
}

export function addDemoTicketListing(listing) {
  const saved = { ...listing, id: nextDemoTicketId++, status: 'pending', createdAt: new Date().toISOString(), sampleData: true };
  demoTicketListings.unshift(saved);
  return saved;
}

function dayKey(date) {
  return date.toISOString().slice(0, 10);
}

export const demoAvailability = new Map();
export const demoBookingRequests = [];
let nextDemoRequestId = 1;

export function addDemoBookingRequest(request) {
  const saved = { ...request, id: nextDemoRequestId++, status: 'new', createdAt: new Date().toISOString() };
  demoBookingRequests.unshift(saved);
  return saved;
}

for (const venue of demoVenues) {
  const days = new Map();
  for (let offset = 1; offset <= 120; offset += 1) {
    const date = new Date();
    date.setUTCHours(12, 0, 0, 0);
    date.setUTCDate(date.getUTCDate() + offset);
    const weekday = date.getUTCDay();
    // Sample dates are visibly labeled as demo data in the UI.
    if ((offset + venue.id * 3) % 5 === 0 || (weekday === 6 && offset % 3 === venue.id % 3)) {
      days.set(dayKey(date), 'open');
    }
  }
  demoAvailability.set(venue.id, days);
}
