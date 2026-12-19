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
    id: 1, slug: 'tingujt-e-pranveres', title: 'Tingujt e Pranverës', titleEn: 'Sounds of Spring', eventDate: '2027-03-21', startTime: '20:00',
    venueName: 'Pallati i Kongreseve', city: 'Tiranë', category: 'Muzikë',
    description: 'Një mbrëmje me muzikë live dhe artistë shqiptarë. Ky është një aktivitet shembull për të parë si paraqiten eventet në platformë.',
    descriptionEn: 'A live music night featuring Albanian artists. This sample event demonstrates how listings appear on the platform.',
    imageUrl: photo('photo-1501386761578-eac5c94b800a'), status: 'published', sampleData: true,
  },
  {
    id: 2, slug: 'netet-e-beratit', title: 'Netët e Beratit', titleEn: 'Nights of Berat', eventDate: '2027-04-17', startTime: '19:00',
    venueName: 'Oborri i Kalasë', city: 'Berat', category: 'Kulturë',
    description: 'Mbrëmje shembull me muzikë, artizanat dhe shije tradicionale në qytetin e një mbi një dritareve.',
    descriptionEn: 'A sample evening with music, artisans, and traditional flavors in the city of a thousand windows.',
    imageUrl: photo('photo-1514525253161-7a46d19cd819'), status: 'published', sampleData: true,
  },
  {
    id: 3, slug: 'jazz-ne-shkoder', title: 'Jazz në Shkodër', titleEn: 'Jazz in Shkodër', eventDate: '2027-05-08', startTime: '20:30',
    venueName: 'Teatri Migjeni', city: 'Shkodër', category: 'Muzikë',
    description: 'Një event shembull për një natë me jazz dhe interpretues nga Shqipëria e rajoni.',
    descriptionEn: 'A sample listing for a night of jazz with performers from Albania and the region.',
    imageUrl: photo('photo-1516280440614-37939bbacd81'), status: 'published', sampleData: true,
  },
];

export const demoTicketListings = [
  { id: 1, eventId: 1, sellerName: 'Arta', sellerEmail: 'arta@example.test', sellerPhone: '', ticketType: 'VIP', section: 'Rreshti 2', quantity: 2, price: 3500, currency: 'ALL', notes: '', status: 'active', createdAt: new Date().toISOString(), sampleData: true },
];

let nextDemoEventId = 4;
let nextDemoTicketId = 2;

export function addDemoEvent(event) {
  const saved = { ...event, id: nextDemoEventId++, sampleData: true };
  demoEvents.unshift(saved);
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
