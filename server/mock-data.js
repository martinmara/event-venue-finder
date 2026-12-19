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
