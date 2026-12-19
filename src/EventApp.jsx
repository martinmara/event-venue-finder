import { useCallback, useEffect, useMemo, useState } from 'react';
import './events.css';

const fallbackImage = 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=1400&q=85';

async function api(url, options = {}) {
  const response = await fetch(url, {
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json', 'Accept-Language': 'en', ...(options.headers || {}) },
    ...options,
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || 'Something went wrong. Please try again.');
  return data;
}

function eventDate(date, options = { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }) {
  return new Intl.DateTimeFormat('en-US', options).format(new Date(`${date}T12:00:00`));
}

function money(amount, currency = 'USD') {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency, maximumFractionDigits: currency === 'USD' ? 0 : 2 }).format(Number(amount));
}

function Brand({ onClick }) {
  return <button className="brand" onClick={onClick} aria-label="Gather home"><span className="brand-symbol"><i /><i /><i /><i /></span><span>Gather<span className="brand-dot">.</span></span></button>;
}

function Header({ page, onPage }) {
  return <>
    <div className="topline"><span>Find your people. Find your place.</span><span className="topline-dot">✳</span><span>Events, venues & tickets</span></div>
    <header className="event-header">
      <Brand onClick={() => onPage('home')} />
      <nav aria-label="Main navigation"><button className={page === 'home' ? 'selected' : ''} onClick={() => onPage('home')}>Events</button><button className={page === 'venues' ? 'selected' : ''} onClick={() => onPage('venues')}>Venues</button><button onClick={() => onPage('sell')}>Sell a ticket</button></nav>
      <div className="header-actions"><button className="owner-link" onClick={() => onPage('owner')}>Venue portal</button><button className="admin-link" onClick={() => onPage('admin')}>Admin <span>↗</span></button></div>
    </header>
  </>;
}

function EventCard({ event, onOpen }) {
  const dateParts = eventDate(event.eventDate, { month: 'short', day: '2-digit' }).replace('.', '').split(' ');
  return <article className="event-card">
    <button className="event-image" onClick={() => onOpen(event.slug)} aria-label={`View ${event.title}`}>
      <img src={event.imageUrl || fallbackImage} alt={event.title} loading="lazy" onError={(error) => { error.currentTarget.src = fallbackImage; }} />
      <span className="event-category">{event.category}</span>
      {event.sampleData && <span className="sample-pill">Preview</span>}
    </button>
    <div className="event-card-content"><div className="event-date-stamp"><strong>{dateParts[1]}</strong><span>{dateParts[0]}</span></div>
      <div className="event-card-info"><div className="event-card-heading"><div><h3>{event.title}</h3><p>{event.venueName} <span>·</span> {event.city}</p></div><span className="event-ticket-count" title={`${event.ticketCount || 0} resale listings`}>♧ {event.ticketCount || 0}</span></div>
        <div className="event-card-bottom"><span>{event.startTime} <i>·</i> {event.category}</span><button onClick={() => onOpen(event.slug)}>Explore event <b>↗</b></button></div>
      </div>
    </div>
  </article>;
}

function VenueCard({ venue, onOpen }) {
  return <article className="venue-card">
    <button className="venue-card-image" onClick={() => onOpen(venue.slug)} aria-label={`View ${venue.name}`}>
      <img src={venue.imageUrl || fallbackImage} alt={venue.name} loading="lazy" onError={(error) => { error.currentTarget.src = fallbackImage; }} />
      <span className="venue-type-pill">{venue.venueType}</span>
    </button>
    <div className="venue-card-body"><div className="venue-card-heading"><div><h3>{venue.name}</h3><p>{venue.city}, {venue.region}</p></div><span className="venue-event-count">{venue.eventCount || 0} events</span></div>
      <div className="venue-card-meta"><span>{venue.capacity} guests</span><span>From {money(venue.startingPrice)}</span></div>
      {venue.availableDates?.length > 0 && <div className="venue-open-hint"><span className="open-dot" /> {venue.availableDates.length} open dates · next {eventDate(venue.availableDates[0], { month: 'short', day: 'numeric' })}</div>}
      <button className="venue-card-link" onClick={() => onOpen(venue.slug)}>Explore venue <span>↗</span></button>
    </div>
  </article>;
}

function EventHome({ events, venues, loading, error, query, setQuery, onEvent, onVenue, onRetry, sampleData }) {
  const visibleEvents = useMemo(() => {
    const search = query.trim().toLocaleLowerCase('en-US');
    return events.filter((event) => !search || `${event.title} ${event.venueName} ${event.city} ${event.category}`.toLocaleLowerCase('en-US').includes(search));
  }, [events, query]);
  return <main>
    <section className="event-hero">
      <div className="hero-orb orb-one" /><div className="hero-orb orb-two" />
      <div className="hero-copy"><span className="eyebrow-bright"><i /> THE GOOD DAY GUIDE</span><h1>Make room for<br /><em>something good.</em></h1><p>Find upcoming concerts, gatherings, and the venues that make them memorable. See the details. Find your ticket.</p>
        <div className="hero-actions"><a className="button-primary" href="#events">Explore events <span>↘</span></a><button className="button-quiet" onClick={() => document.getElementById('venues')?.scrollIntoView({ behavior: 'smooth' })}>Browse venues <span>↗</span></button></div>
      </div>
      <div className="hero-art" aria-hidden="true"><div className="hero-photo hero-photo-back"><img src="https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&w=800&q=85" alt="" /></div><div className="hero-photo hero-photo-front"><img src="https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=800&q=85" alt="" /></div><span className="hero-sticker">good<br />things<br /><i>happen</i></span><span className="hero-spark spark-a">✳</span><span className="hero-spark spark-b">✦</span></div>
      <label className="event-search"><span>⌕</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by event, venue, or city" aria-label="Search events" /><small>SEARCH</small></label>
    </section>
    <section className="events-section" id="events">
      <div className="section-top"><div><span className="section-kicker">GET OUT THERE</span><h2>Upcoming events<span className="accent-dot">.</span></h2><p>Fresh plans, good people, and places worth going to.</p></div><span className="event-total">{loading ? '—' : visibleEvents.length}<small> events</small></span></div>
      {sampleData && <div className="sample-notice"><span>✳</span> Preview listings are examples. Admins add the real event schedule and venues.</div>}
      {error && <div className="state-panel"><h3>Events could not load</h3><p>{error}</p><button className="button-primary" onClick={onRetry}>Try again</button></div>}
      {loading && <div className="event-grid">{[1, 2, 3].map((item) => <div className="event-skeleton" key={item}><span /><i /><i /></div>)}</div>}
      {!loading && !error && visibleEvents.length > 0 && <div className="event-grid">{visibleEvents.map((event) => <EventCard key={event.id} event={event} onOpen={onEvent} />)}</div>}
      {!loading && !error && visibleEvents.length === 0 && <div className="state-panel"><h3>No events match that search</h3><p>Try a venue, city, or event name.</p></div>}
      <div className="editorial-note"><span className="editorial-mark">✳</span><div><strong>Events are added by our team</strong><p>Browse published events and their details. Resale ticket listings are reviewed before they appear.</p></div><span className="editorial-arrow">↗</span></div>
    </section>
    <section className="venues-section" id="venues"><div className="section-top"><div><span className="section-kicker">ROOM FOR EVERY KIND OF GATHERING</span><h2>Find your place<span className="accent-dot">.</span></h2><p>Browse spaces, explore the details, and see which events are coming up.</p></div><button className="button-light" onClick={() => onVenue('')}>All venues <span>↗</span></button></div>
      <div className="venue-grid">{venues.slice(0, 3).map((venue) => <VenueCard key={venue.id} venue={venue} onOpen={onVenue} />)}</div>
    </section>
  </main>;
}

function EventDetail({ slug, onBack, onSell, onVenue }) {
  const [event, setEvent] = useState(null); const [loading, setLoading] = useState(true); const [error, setError] = useState('');
  const load = useCallback(async () => { setLoading(true); setError(''); try { const data = await api(`/api/events/${encodeURIComponent(slug)}`); setEvent(data.event); } catch (err) { setError(err.message); setEvent(null); } finally { setLoading(false); } }, [slug]);
  useEffect(() => { load(); }, [load]);
  if (loading) return <main className="detail-shell"><div className="state-panel">Loading event…</div></main>;
  if (error || !event) return <main className="detail-shell"><button className="back-button" onClick={onBack}>← Back to events</button><div className="state-panel"><h2>Event not available</h2><p>{error}</p></div></main>;
  return <main className="detail-shell"><button className="back-button" onClick={onBack}>← Back to events</button>
    <article className="event-detail-card"><div className="detail-cover"><img src={event.imageUrl || fallbackImage} alt={event.title} onError={(error) => { error.currentTarget.src = fallbackImage; }} /><span>{event.category}</span></div>
      <div className="detail-main"><div className="detail-heading"><div><span className="section-kicker">{event.city} · {event.venueName}</span><h1>{event.title}</h1></div>{event.sampleData && <span className="sample-pill sample-pill-dark">PREVIEW</span>}</div>
        <div className="event-facts"><div><span>▦</span><small>Date</small><strong>{eventDate(event.eventDate)}</strong></div><div><span>◷</span><small>Start time</small><strong>{event.startTime}</strong></div><div><span>⌖</span><small>Venue</small><strong>{event.venueName}, {event.city}</strong></div></div>
        <div className="detail-description"><h2>About this event</h2><p>{event.description}</p></div>
        {event.venueSlug && <button className="event-venue-link" onClick={() => onVenue(event.venueSlug)}><img src={event.venueImageUrl || fallbackImage} alt="" /><span><small>HOSTED AT</small><strong>{event.venueName}</strong><i>{event.venueType} · up to {event.venueCapacity} guests</i></span><b>Explore venue ↗</b></button>}
        <div className="resale-heading"><div><span className="section-kicker">{event.ticketListings.length} resale listings</span><h2>Tickets from the community</h2></div><button className="button-primary" onClick={() => onSell(event.slug)}>＋ List a ticket</button></div>
        {event.ticketListings.length === 0 && <div className="empty-tickets"><span>✳</span><strong>No resale tickets listed yet.</strong><p>Have a ticket you can’t use? List it for another fan.</p><button className="text-link" onClick={() => onSell(event.slug)}>List a ticket ↗</button></div>}
        {event.ticketListings.length > 0 && <div className="ticket-list">{event.ticketListings.map((ticket) => <article className="ticket-card" key={ticket.id}><div className="ticket-card-type"><span>♧</span><div><strong>{ticket.ticketType}</strong><small>{ticket.section || 'General admission'}</small></div></div><div className="ticket-card-count"><strong>{ticket.quantity}</strong><span>tickets</span></div><div className="ticket-card-price"><strong>{money(ticket.price, ticket.currency)}</strong><span>each</span></div><div className="ticket-seller"><span>Seller: {ticket.sellerName}</span><a href={`mailto:${encodeURIComponent(ticket.sellerEmail)}?subject=${encodeURIComponent(event.title)}`}>Contact seller ↗</a>{ticket.sellerPhone && <a href={`tel:${encodeURIComponent(ticket.sellerPhone)}`}>{ticket.sellerPhone}</a>}</div>{ticket.notes && <p className="ticket-note">{ticket.notes}</p>}</article>)}</div>}
        <p className="transfer-note">Listings are offered by individual sellers. Payment and ticket transfer are arranged directly between buyer and seller.</p>
      </div>
    </article>
  </main>;
}

function VenueDirectory({ venues, loading, onOpen }) {
  const [city, setCity] = useState(''); const [date, setDate] = useState(''); const [guests, setGuests] = useState('');
  const visibleVenues = venues.filter((venue) => (!city || `${venue.city} ${venue.region}`.toLowerCase().includes(city.toLowerCase()))
    && (!guests || Number(venue.capacity) >= Number(guests)) && (!date || venue.availableDates?.includes(date)));
  return <main className="venues-page"><section className="page-hero"><span className="section-kicker">THE SPACES BEHIND THE PLANS</span><h1>Places to come<br /><em>together.</em></h1><p>Explore venues by location, open dates, and size. Find the right room for the moment.</p></section>
    <div className="venue-search-filters"><label className="field-label">City or region<input value={city} onChange={(event) => setCity(event.target.value)} placeholder="Anywhere" /></label><label className="field-label">Open date<input type="date" min={new Date().toISOString().slice(0, 10)} value={date} onChange={(event) => setDate(event.target.value)} /></label><label className="field-label">Guests<input type="number" min="1" max="9999" value={guests} onChange={(event) => setGuests(event.target.value)} placeholder="Any size" /></label><button className="button-light" onClick={() => { setCity(''); setDate(''); setGuests(''); }}>Clear filters</button></div>
    <div className="venue-grid">{loading ? [1,2,3].map((item) => <div className="event-skeleton" key={item} />) : visibleVenues.map((venue) => <VenueCard key={venue.id} venue={venue} onOpen={onOpen} />)}</div>{!loading && visibleVenues.length === 0 && <div className="state-panel"><h2>No venues match your filters</h2><p>Try another city, date, or guest count.</p></div>}</main>;
}

function VenueDetail({ slug, onBack, onEvent }) {
  const [venue, setVenue] = useState(null); const [events, setEvents] = useState([]); const [loading, setLoading] = useState(true); const [error, setError] = useState('');
  const [request, setRequest] = useState({ eventDate: '', contactName: '', contactEmail: '', eventType: 'Wedding', guestCount: '40', notes: '' }); const [requestError, setRequestError] = useState(''); const [requestMessage, setRequestMessage] = useState(''); const [requestBusy, setRequestBusy] = useState(false);
  const load = useCallback(async () => { setLoading(true); setError(''); try { const data = await api(`/api/venues/${encodeURIComponent(slug)}`); setVenue(data.venue); setEvents(data.events); } catch (err) { setError(err.message); setVenue(null); } finally { setLoading(false); } }, [slug]);
  useEffect(() => { load(); }, [load]);
  async function submitRequest(event) {
    event.preventDefault(); setRequestBusy(true); setRequestError(''); setRequestMessage('');
    try {
      const data = await api(`/api/venues/${encodeURIComponent(slug)}/requests`, { method: 'POST', body: JSON.stringify({ ...request, guestCount: Number(request.guestCount) }) });
      setRequestMessage('Your request has been sent to the venue.'); setRequest({ ...request, contactName: '', contactEmail: '', notes: '' });
    } catch (err) { setRequestError(err.message); } finally { setRequestBusy(false); }
  }
  if (loading) return <main className="detail-shell"><div className="state-panel">Loading venue…</div></main>;
  if (error || !venue) return <main className="detail-shell"><button className="back-button" onClick={onBack}>← Back to venues</button><div className="state-panel"><h2>Venue not available</h2><p>{error}</p></div></main>;
  const openDates = venue.availableDates || [];
  return <main className="venue-detail-page"><button className="back-button" onClick={onBack}>← Back to venues</button><div className="venue-detail-cover"><img src={venue.imageUrl || fallbackImage} alt={venue.name} /></div><section className="venue-detail-content"><div><span className="section-kicker">{venue.city}, {venue.region} · {venue.venueType}</span><h1>{venue.name}</h1><p>{venue.description}</p></div><div className="venue-stats"><span><strong>{venue.capacity}</strong> guest capacity</span><span><strong>{money(venue.startingPrice)}</strong> starting price</span></div></section>
    <section className="venue-booking-grid"><div className="availability-panel"><span className="section-kicker">LIVE AVAILABILITY</span><h2>Find an open date<span className="accent-dot">.</span></h2><p>Dates are updated by the venue. Choose an open day to send a booking request.</p>{openDates.length ? <div className="available-date-list">{openDates.slice(0, 24).map((date) => <button className={request.eventDate === date ? 'date-choice active' : 'date-choice'} type="button" key={date} onClick={() => { setRequest({ ...request, eventDate: date }); setRequestMessage(''); }}><strong>{eventDate(date, { month: 'short', day: 'numeric' })}</strong><span>{eventDate(date, { weekday: 'short' })}</span></button>)}</div> : <div className="availability-empty">No open dates are listed yet. Check back soon.</div>}</div>
      <form className="booking-request-form" onSubmit={submitRequest}><span className="section-kicker">PLAN YOUR EVENT</span><h2>Ask about a date</h2><label className="field-label">Open date<select value={request.eventDate} onChange={(event) => setRequest({ ...request, eventDate: event.target.value })} required><option value="">Choose an available date</option>{openDates.map((date) => <option key={date} value={date}>{eventDate(date)}</option>)}</select></label><div className="form-two"><label className="field-label">Your name<input value={request.contactName} onChange={(event) => setRequest({ ...request, contactName: event.target.value })} required minLength="2" maxLength="160" /></label><label className="field-label">Email<input type="email" value={request.contactEmail} onChange={(event) => setRequest({ ...request, contactEmail: event.target.value })} required maxLength="190" /></label></div><div className="form-two"><label className="field-label">Event type<select value={request.eventType} onChange={(event) => setRequest({ ...request, eventType: event.target.value })}><option>Wedding</option><option>Birthday</option><option>Private dinner</option><option>Corporate event</option><option>Other</option></select></label><label className="field-label">Guests<input type="number" min="1" max={venue.capacity} value={request.guestCount} onChange={(event) => setRequest({ ...request, guestCount: event.target.value })} required /></label></div><label className="field-label">Message (optional)<textarea rows="3" maxLength="2000" value={request.notes} onChange={(event) => setRequest({ ...request, notes: event.target.value })} /></label>{requestError && <p className="form-alert" role="alert">{requestError}</p>}{requestMessage && <p className="success-alert" role="status">✓ {requestMessage}</p>}<button className="button-primary" disabled={requestBusy || !openDates.length}>{requestBusy ? 'Sending…' : 'Send booking request'} ↗</button><small className="form-footnote">This is a request, not a confirmed reservation.</small></form></section>
    <section className="venue-events"><div className="section-top"><div><span className="section-kicker">ON THE CALENDAR</span><h2>Events at this venue<span className="accent-dot">.</span></h2></div></div>{events.length ? <div className="event-grid">{events.map((event) => <EventCard key={event.id} event={event} onOpen={onEvent} />)}</div> : <div className="state-panel"><h3>No upcoming events here</h3><p>Check back for new dates.</p></div>}</section></main>;
}

function TicketForm({ events, selectedSlug, onDone, onBack }) {
  const [form, setForm] = useState({ eventSlug: selectedSlug || '', sellerName: '', sellerEmail: '', sellerPhone: '', ticketType: '', section: '', quantity: '1', price: '', currency: 'USD', notes: '' });
  const [busy, setBusy] = useState(false); const [error, setError] = useState(''); const [success, setSuccess] = useState('');
  const selectedEvent = events.find((event) => event.slug === form.eventSlug);
  async function submit(event) {
    event.preventDefault(); setBusy(true); setError(''); setSuccess('');
    try { const data = await api(`/api/events/${encodeURIComponent(form.eventSlug)}/tickets`, { method: 'POST', body: JSON.stringify({ ...form, quantity: Number(form.quantity), price: Number(form.price) }) }); setSuccess(data.message); setForm({ ...form, sellerName: '', sellerEmail: '', sellerPhone: '', ticketType: '', section: '', quantity: '1', price: '', notes: '' }); onDone(); }
    catch (err) { setError(err.message); } finally { setBusy(false); }
  }
  return <main className="sell-shell"><button className="back-button" onClick={onBack}>← Back</button><div className="sell-layout"><aside className="sell-aside"><span className="section-kicker">THE TICKET EXCHANGE</span><h1>Pass it on<span>.</span></h1><p>List a ticket you can’t use and help someone else make a great night of it.</p><div className="sell-rule"><span>✳</span></div><p className="sell-aside-small">Every listing is reviewed before it appears on the event page. Payments happen directly between people.</p></aside>
    <form className="sell-form" onSubmit={submit}><div className="form-heading"><span className="section-kicker">SELL A TICKET</span><h2>Share the details</h2><p>We’ll review your listing before it goes live.</p></div>
      <label className="field-label">Event<select value={form.eventSlug} onChange={(event) => setForm({ ...form, eventSlug: event.target.value })} required><option value="">Choose an event</option>{events.map((item) => <option key={item.id} value={item.slug}>{item.title} · {item.city}</option>)}</select></label>
      {selectedEvent && <div className="selected-event-chip"><img src={selectedEvent.imageUrl || fallbackImage} alt="" /><span><strong>{selectedEvent.title}</strong><small>{eventDate(selectedEvent.eventDate, { day: 'numeric', month: 'short', year: 'numeric' })} · {selectedEvent.city}</small></span></div>}
      <div className="form-two"><label className="field-label">Your name<input value={form.sellerName} onChange={(event) => setForm({ ...form, sellerName: event.target.value })} required minLength="2" maxLength="120" autoComplete="name" /></label><label className="field-label">Email<input type="email" value={form.sellerEmail} onChange={(event) => setForm({ ...form, sellerEmail: event.target.value })} required maxLength="190" autoComplete="email" /></label></div>
      <div className="form-two"><label className="field-label">Phone (optional)<input type="tel" value={form.sellerPhone} onChange={(event) => setForm({ ...form, sellerPhone: event.target.value })} maxLength="40" autoComplete="tel" /></label><label className="field-label">Ticket type<input value={form.ticketType} onChange={(event) => setForm({ ...form, ticketType: event.target.value })} required minLength="2" maxLength="80" placeholder="VIP, General admission…" /></label></div>
      <div className="form-two"><label className="field-label">Section or seat (optional)<input value={form.section} onChange={(event) => setForm({ ...form, section: event.target.value })} maxLength="100" /></label><label className="field-label">Quantity<input type="number" min="1" max="20" value={form.quantity} onChange={(event) => setForm({ ...form, quantity: event.target.value })} required /></label></div>
      <div className="form-two"><label className="field-label">Price per ticket<input type="number" min="0.01" max="10000000" step="0.01" value={form.price} onChange={(event) => setForm({ ...form, price: event.target.value })} required /></label><label className="field-label">Currency<select value={form.currency} onChange={(event) => setForm({ ...form, currency: event.target.value })}><option value="USD">USD — US Dollar</option><option value="EUR">EUR — Euro</option><option value="GBP">GBP — Pound sterling</option></select></label></div>
      <label className="field-label">Note for the buyer (optional)<textarea rows="3" maxLength="1000" value={form.notes} onChange={(event) => setForm({ ...form, notes: event.target.value })} /></label>
      {error && <p className="form-alert" role="alert">{error}</p>}{success && <p className="success-alert" role="status">✓ {success}</p>}
      <button className="button-primary submit-ticket" disabled={busy || !form.eventSlug}>{busy ? 'Submitting…' : 'Submit for review'} <span>↗</span></button><p className="form-footnote">Never share card details or passwords. Payment and ticket transfer happen directly between buyer and seller.</p>
    </form></div></main>;
}

function OwnerPage({ onHome }) {
  const [owner, setOwner] = useState(null); const [checking, setChecking] = useState(true); const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ email: '', password: '', venueName: '', city: '', region: '', venueType: 'Event venue', capacity: '80', startingPrice: '1500', description: '' });
  const [busy, setBusy] = useState(false); const [error, setError] = useState('');
  useEffect(() => { api('/api/auth/session').then((data) => setOwner(data.owner)).catch(() => setOwner(null)).finally(() => setChecking(false)); }, []);
  async function authenticate(event) {
    event.preventDefault(); setBusy(true); setError('');
    try { const endpoint = mode === 'register' ? '/api/auth/register' : '/api/auth/login'; const data = await api(endpoint, { method: 'POST', body: JSON.stringify(form) }); setOwner(data.owner); }
    catch (err) { setError(err.message); } finally { setBusy(false); }
  }
  async function logout() { await api('/api/auth/logout', { method: 'POST', body: '{}' }).catch(() => {}); setOwner(null); setMode('login'); }
  if (checking) return <main className="owner-shell"><div className="state-panel">Loading venue access…</div></main>;
  if (owner) return <OwnerDashboard owner={owner} onHome={onHome} onLogout={logout} />;
  return <main className="owner-shell"><button className="back-button" onClick={onHome}>← Back to the site</button><div className="owner-auth-card"><div className="admin-emblem">✳</div><span className="section-kicker">VENUE PORTAL</span><h1>{mode === 'register' ? 'Bring your venue to Gather' : 'Welcome back'}</h1><p>{mode === 'register' ? 'Create an owner account to publish your venue, update open dates, and manage booking requests.' : 'Sign in to keep your venue details and calendar up to date.'}</p>
    <form onSubmit={authenticate}>{mode === 'register' && <><label className="field-label">Venue name<input value={form.venueName} onChange={(event) => setForm({ ...form, venueName: event.target.value })} required minLength="3" maxLength="180" /></label><div className="form-two"><label className="field-label">City<input value={form.city} onChange={(event) => setForm({ ...form, city: event.target.value })} required maxLength="120" /></label><label className="field-label">State / region<input value={form.region} onChange={(event) => setForm({ ...form, region: event.target.value })} required maxLength="120" /></label></div><div className="form-two"><label className="field-label">Venue style<input value={form.venueType} onChange={(event) => setForm({ ...form, venueType: event.target.value })} required maxLength="100" /></label><label className="field-label">Guest capacity<input type="number" min="1" max="9999" value={form.capacity} onChange={(event) => setForm({ ...form, capacity: event.target.value })} required /></label></div><label className="field-label">Starting price (USD)<input type="number" min="1" max="2000000" value={form.startingPrice} onChange={(event) => setForm({ ...form, startingPrice: event.target.value })} required /></label><label className="field-label">About your venue<textarea rows="3" minLength="20" maxLength="2000" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} required /></label></>}
      <label className="field-label">Email<input type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required maxLength="190" autoComplete="email" /></label><label className="field-label">Password<input type="password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} required minLength={mode === 'register' ? 10 : 1} maxLength="128" autoComplete={mode === 'register' ? 'new-password' : 'current-password'} /></label>
      {error && <p className="form-alert" role="alert">{error}</p>}<button className="button-primary" disabled={busy}>{busy ? 'Please wait…' : mode === 'register' ? 'Create venue account' : 'Sign in'} ↗</button></form><button className="owner-mode-switch" onClick={() => { setError(''); setMode(mode === 'register' ? 'login' : 'register'); }}>{mode === 'register' ? 'Already have an account? Sign in' : 'New to Gather? Register your venue'}</button></div></main>;
}

function dateOffsetIso(offset) {
  const date = new Date(); date.setUTCHours(12, 0, 0, 0); date.setUTCDate(date.getUTCDate() + offset); return date.toISOString().slice(0, 10);
}

function OwnerDashboard({ owner, onHome, onLogout }) {
  const venue = owner.venue || {};
  const [profile, setProfile] = useState({ name: venue.name || owner.venueName || '', city: venue.city || '', region: venue.region || '', venueType: venue.venueType || '', capacity: String(venue.capacity || ''), startingPrice: String(venue.startingPrice || ''), description: venue.description || '' });
  const [dates, setDates] = useState([]); const [requests, setRequests] = useState([]); const [error, setError] = useState(''); const [notice, setNotice] = useState(''); const [saving, setSaving] = useState(false);
  const load = useCallback(async () => {
    try { const from = dateOffsetIso(0); const to = dateOffsetIso(59); const [calendar, requestData] = await Promise.all([api(`/api/owner/availability?from=${from}&to=${to}`), api('/api/owner/requests?status=all')]); setDates(calendar.dates); setRequests(requestData.requests); setError(''); }
    catch (err) { setError(err.message); }
  }, []);
  useEffect(() => { load(); }, [load]);
  async function saveProfile(event) {
    event.preventDefault(); setSaving(true); setError(''); setNotice('');
    try { const data = await api('/api/owner/profile', { method: 'PUT', body: JSON.stringify({ ...profile, capacity: Number(profile.capacity), startingPrice: Number(profile.startingPrice) }) }); setProfile({ ...profile, name: data.owner.venue.name }); setNotice('Venue details updated.'); }
    catch (err) { setError(err.message); } finally { setSaving(false); }
  }
  async function toggleDate(date) {
    const current = dates.find((item) => item.date === date)?.status; const status = current === 'open' ? 'blocked' : 'open'; setError(''); setNotice('');
    try { await api('/api/owner/availability', { method: 'PUT', body: JSON.stringify({ date, status }) }); await load(); }
    catch (err) { setError(err.message); }
  }
  async function updateRequest(id, status) {
    try { await api(`/api/owner/requests/${id}`, { method: 'PUT', body: JSON.stringify({ status }) }); await load(); }
    catch (err) { setError(err.message); }
  }
  return <main className="owner-dashboard"><div className="owner-dashboard-head"><div><span className="section-kicker">VENUE PORTAL</span><h1>Your place, up to date<span className="accent-dot">.</span></h1><p>Manage availability and respond to booking requests. Signed in as {owner.email}.</p></div><div><button className="button-light" onClick={onHome}>View public site</button><button className="text-link" onClick={onLogout}>Sign out</button></div></div>
    {error && <p className="form-alert" role="alert">{error}</p>}{notice && <p className="success-alert" role="status">✓ {notice}</p>}
    <div className="owner-dashboard-grid"><section className="owner-panel"><span className="section-kicker">VENUE PROFILE</span><h2>{profile.name}</h2><form onSubmit={saveProfile}><label className="field-label">Venue name<input value={profile.name} onChange={(event) => setProfile({ ...profile, name: event.target.value })} required minLength="3" maxLength="180" /></label><div className="form-two"><label className="field-label">City<input value={profile.city} onChange={(event) => setProfile({ ...profile, city: event.target.value })} required maxLength="120" /></label><label className="field-label">State / region<input value={profile.region} onChange={(event) => setProfile({ ...profile, region: event.target.value })} required maxLength="120" /></label></div><div className="form-two"><label className="field-label">Style<input value={profile.venueType} onChange={(event) => setProfile({ ...profile, venueType: event.target.value })} required maxLength="100" /></label><label className="field-label">Guest capacity<input type="number" min="1" max="9999" value={profile.capacity} onChange={(event) => setProfile({ ...profile, capacity: event.target.value })} required /></label></div><label className="field-label">Starting price (USD)<input type="number" min="1" max="2000000" value={profile.startingPrice} onChange={(event) => setProfile({ ...profile, startingPrice: event.target.value })} required /></label><label className="field-label">Description<textarea rows="4" minLength="20" maxLength="2000" value={profile.description} onChange={(event) => setProfile({ ...profile, description: event.target.value })} required /></label><button className="button-primary" disabled={saving}>{saving ? 'Saving…' : 'Save venue profile'} ↗</button></form></section>
      <div className="owner-stack"><section className="owner-panel"><span className="section-kicker">NEXT 60 DAYS</span><h2>Availability calendar</h2><p>Click dates to mark them open or unavailable. Open dates appear on your public venue page.</p><div className="availability-calendar">{Array.from({ length: 60 }, (_, index) => dateOffsetIso(index)).map((date) => { const status = dates.find((item) => item.date === date)?.status; return <button type="button" className={`availability-day ${status || 'closed'}`} key={date} onClick={() => toggleDate(date)} aria-label={`${eventDate(date)}, ${status || 'not listed'}`}><small>{eventDate(date, { weekday: 'short' })}</small><strong>{Number(date.slice(-2))}</strong></button>; })}</div><div className="calendar-legend"><span><i className="legend-open" /> Open</span><span><i className="legend-blocked" /> Unavailable</span><span><i className="legend-closed" /> Not listed</span></div></section>
        <section className="owner-panel"><div className="section-top owner-requests-head"><div><span className="section-kicker">INQUIRIES</span><h2>Booking requests</h2></div><span className="event-total">{requests.length}<small> total</small></span></div>{requests.length ? <div className="owner-request-list">{requests.map((request) => <article className="owner-request-row" key={request.id}><div><strong>{request.contactName} · {request.eventType}</strong><span>{eventDate(request.eventDate)} · {request.guestCount} guests</span><a href={`mailto:${encodeURIComponent(request.contactEmail)}`}>{request.contactEmail}</a>{request.notes && <p>{request.notes}</p>}</div><select aria-label="Booking request status" value={request.status} onChange={(event) => updateRequest(request.id, event.target.value)}><option value="new">New</option><option value="reviewing">Reviewing</option><option value="accepted">Accepted</option><option value="declined">Declined</option></select></article>)}</div> : <div className="availability-empty">No booking requests yet. New requests will appear here.</div>}</section></div>
    </div>
  </main>;
}

function AdminPage({ onHome, onRefresh }) {
  const [admin, setAdmin] = useState(null); const [checking, setChecking] = useState(true); const [email, setEmail] = useState(''); const [password, setPassword] = useState(''); const [busy, setBusy] = useState(false); const [error, setError] = useState('');
  useEffect(() => { api('/api/admin/session').then((data) => setAdmin(data.admin)).catch(() => setAdmin(null)).finally(() => setChecking(false)); }, []);
  async function login(event) { event.preventDefault(); setBusy(true); setError(''); try { const data = await api('/api/admin/login', { method: 'POST', body: JSON.stringify({ email, password }) }); setAdmin(data.admin); } catch (err) { setError(err.message); } finally { setBusy(false); } }
  async function logout() { await api('/api/admin/logout', { method: 'POST', body: '{}' }).catch(() => {}); setAdmin(null); setPassword(''); onRefresh(); }
  if (checking) return <main className="admin-shell"><div className="state-panel">Loading admin access…</div></main>;
  if (!admin) return <main className="admin-shell"><button className="back-button" onClick={onHome}>← Back to the site</button><div className="admin-login-card"><div className="admin-emblem">✳</div><span className="section-kicker">GATHER ADMIN</span><h1>Sign in to manage</h1><p>Add events and venues, and review resale ticket listings.</p><form onSubmit={login}><label className="field-label">Email<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required autoComplete="username" /></label><label className="field-label">Password<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} required autoComplete="current-password" /></label>{error && <p className="form-alert" role="alert">{error}</p>}<button className="button-primary" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'} ↗</button></form></div></main>;
  return <AdminDashboard admin={admin} onHome={onHome} onLogout={logout} onRefresh={onRefresh} />;
}

function AdminDashboard({ admin, onHome, onLogout, onRefresh }) {
  const [events, setEvents] = useState([]); const [venues, setVenues] = useState([]); const [tickets, setTickets] = useState([]); const [ticketFilter, setTicketFilter] = useState('pending');
  const [busy, setBusy] = useState(false); const [notice, setNotice] = useState(''); const [error, setError] = useState(''); const [editingVenue, setEditingVenue] = useState('');
  const blankVenue = { name: '', city: '', region: '', venueType: 'Garden & greenhouse', capacity: '', startingPrice: '', description: '', imageUrl: '' };
  const [venueForm, setVenueForm] = useState(blankVenue);
  const [eventForm, setEventForm] = useState({ title: '', venueId: '', eventDate: '', startTime: '19:00', category: 'Music', description: '', imageUrl: '', status: 'published' });
  const load = useCallback(async () => {
    try {
      const [eventData, venueData, ticketData] = await Promise.all([api('/api/admin/events'), api('/api/admin/venues'), api(`/api/admin/tickets?status=${ticketFilter}`)]);
      setEvents(eventData.events); setVenues(venueData.venues); setTickets(ticketData.tickets); setError('');
      setEventForm((current) => ({ ...current, venueId: current.venueId || String(venueData.venues[0]?.id || '') }));
    } catch (err) { setError(err.message); }
  }, [ticketFilter]);
  useEffect(() => { load(); }, [load]);
  async function saveVenue(event) {
    event.preventDefault(); setBusy(true); setError(''); setNotice('');
    try {
      const payload = { ...venueForm, capacity: Number(venueForm.capacity), startingPrice: Number(venueForm.startingPrice), imageUrl: venueForm.imageUrl || fallbackImage };
      await api(editingVenue ? `/api/admin/venues/${editingVenue}` : '/api/admin/venues', { method: editingVenue ? 'PUT' : 'POST', body: JSON.stringify(payload) });
      setVenueForm(blankVenue); setEditingVenue(''); setNotice(editingVenue ? 'Venue updated.' : 'Venue added.'); await load(); onRefresh();
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  }
  async function saveEvent(event) {
    event.preventDefault(); setBusy(true); setError(''); setNotice('');
    try {
      await api('/api/admin/events', { method: 'POST', body: JSON.stringify({ ...eventForm, venueId: Number(eventForm.venueId), imageUrl: eventForm.imageUrl || fallbackImage }) });
      setEventForm((current) => ({ ...current, title: '', eventDate: '', startTime: '19:00', description: '', imageUrl: '', status: 'published' }));
      setNotice('Event saved.'); await load(); onRefresh();
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  }
  async function updateEventStatus(id, status) { try { await api(`/api/admin/events/${id}`, { method: 'PUT', body: JSON.stringify({ status }) }); await load(); onRefresh(); } catch (err) { setError(err.message); } }
  async function updateTicketStatus(id, status) { try { await api(`/api/admin/tickets/${id}`, { method: 'PUT', body: JSON.stringify({ status }) }); await load(); onRefresh(); } catch (err) { setError(err.message); } }
  function editVenue(venue) { setEditingVenue(String(venue.id)); setVenueForm({ name: venue.name, city: venue.city, region: venue.region, venueType: venue.venueType, capacity: String(venue.capacity), startingPrice: String(venue.startingPrice), description: venue.description, imageUrl: venue.imageUrl }); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  return <main className="admin-dashboard">
    <div className="admin-dashboard-head"><div><span className="section-kicker">GATHER · ADMIN</span><h1>Control room<span className="accent-dot">.</span></h1><p>Manage your venues, event calendar, and ticket exchange. <small>{admin.email}</small></p></div><div><button className="button-light" onClick={onHome}>View public site</button><button className="text-link" onClick={onLogout}>Sign out</button></div></div>
    {error && <p className="form-alert" role="alert">{error}</p>}{notice && <p className="success-alert" role="status">✓ {notice}</p>}
    <div className="admin-columns">
      <div className="admin-stack">
        <section className="admin-panel"><span className="section-kicker">01 · VENUE MANAGER</span><h2>{editingVenue ? 'Edit venue' : 'Add a venue'}</h2><form onSubmit={saveVenue}>
          <label className="field-label">Venue name<input value={venueForm.name} onChange={(event) => setVenueForm({ ...venueForm, name: event.target.value })} required minLength="3" maxLength="180" /></label>
          <div className="form-two"><label className="field-label">City<input value={venueForm.city} onChange={(event) => setVenueForm({ ...venueForm, city: event.target.value })} required maxLength="120" /></label><label className="field-label">State / region<input value={venueForm.region} onChange={(event) => setVenueForm({ ...venueForm, region: event.target.value })} required maxLength="120" /></label></div>
          <div className="form-two"><label className="field-label">Style<input value={venueForm.venueType} onChange={(event) => setVenueForm({ ...venueForm, venueType: event.target.value })} required maxLength="100" /></label><label className="field-label">Guest capacity<input type="number" min="1" max="9999" value={venueForm.capacity} onChange={(event) => setVenueForm({ ...venueForm, capacity: event.target.value })} required /></label></div>
          <label className="field-label">Starting price (USD)<input type="number" min="1" max="2000000" value={venueForm.startingPrice} onChange={(event) => setVenueForm({ ...venueForm, startingPrice: event.target.value })} required /></label>
          <label className="field-label">About the venue<textarea rows="3" minLength="20" maxLength="5000" value={venueForm.description} onChange={(event) => setVenueForm({ ...venueForm, description: event.target.value })} required /></label>
          <label className="field-label">Photo URL (HTTPS)<input type="url" value={venueForm.imageUrl} onChange={(event) => setVenueForm({ ...venueForm, imageUrl: event.target.value })} placeholder="https://…" /></label>
          <div className="admin-form-actions"><button className="button-primary" disabled={busy}>{busy ? 'Saving…' : editingVenue ? 'Update venue' : 'Add venue'} ↗</button>{editingVenue && <button className="button-light" type="button" onClick={() => { setEditingVenue(''); setVenueForm(blankVenue); }}>Cancel edit</button>}</div>
        </form></section>
        <section className="admin-panel"><span className="section-kicker">02 · EVENT MANAGER</span><h2>Add an event</h2><form onSubmit={saveEvent}>
          <label className="field-label">Event title<input value={eventForm.title} onChange={(event) => setEventForm({ ...eventForm, title: event.target.value })} required minLength="3" maxLength="180" /></label>
          <div className="form-two"><label className="field-label">Date<input type="date" min={new Date().toISOString().slice(0, 10)} value={eventForm.eventDate} onChange={(event) => setEventForm({ ...eventForm, eventDate: event.target.value })} required /></label><label className="field-label">Start time<input type="time" value={eventForm.startTime} onChange={(event) => setEventForm({ ...eventForm, startTime: event.target.value })} required /></label></div>
          <label className="field-label">Venue<select value={eventForm.venueId} onChange={(event) => setEventForm({ ...eventForm, venueId: event.target.value })} required><option value="">Choose a venue</option>{venues.map((venue) => <option key={venue.id} value={venue.id}>{venue.name} · {venue.city}</option>)}</select></label>
          <div className="form-two"><label className="field-label">Category<select value={eventForm.category} onChange={(event) => setEventForm({ ...eventForm, category: event.target.value })}><option>Music</option><option>Culture</option><option>Sports</option><option>Family</option><option>Festival</option><option>Other</option></select></label><label className="field-label">Publish<select value={eventForm.status} onChange={(event) => setEventForm({ ...eventForm, status: event.target.value })}><option value="published">Publish immediately</option><option value="draft">Save as draft</option></select></label></div>
          <label className="field-label">Description<textarea rows="3" minLength="20" maxLength="5000" value={eventForm.description} onChange={(event) => setEventForm({ ...eventForm, description: event.target.value })} required /></label>
          <label className="field-label">Event photo URL (HTTPS)<input type="url" value={eventForm.imageUrl} onChange={(event) => setEventForm({ ...eventForm, imageUrl: event.target.value })} placeholder="https://…" /></label>
          <button className="button-primary" disabled={busy || !venues.length}>{busy ? 'Saving…' : eventForm.status === 'draft' ? 'Save draft' : 'Publish event'} ↗</button>{!venues.length && <p className="form-footnote">Add a venue before creating an event.</p>}
        </form></section>
      </div>
      <div className="admin-stack">
        <section className="admin-panel"><span className="section-kicker">03 · YOUR VENUES</span><h2>Venue listings</h2>{venues.length === 0 && <p className="empty-admin">No venues yet. Add one to create your first event.</p>}<div className="admin-venue-list">{venues.map((venue) => <article className="admin-venue-row" key={venue.id}><img src={venue.imageUrl || fallbackImage} alt="" /><div><strong>{venue.name}</strong><span>{venue.city}, {venue.region} · {venue.capacity} guests</span></div><button onClick={() => editVenue(venue)}>Edit</button></article>)}</div></section>
        <section className="admin-panel"><span className="section-kicker">04 · YOUR CALENDAR</span><h2>Events</h2><div className="admin-event-list">{events.map((event) => <article className="admin-event-row" key={event.id}><img src={event.imageUrl || fallbackImage} alt="" /><div><strong>{event.title}</strong><span>{eventDate(event.eventDate, { day: 'numeric', month: 'short', year: 'numeric' })} · {event.venueName}</span></div><select aria-label="Event status" value={event.status} onChange={(change) => updateEventStatus(event.id, change.target.value)}><option value="published">Published</option><option value="draft">Draft</option><option value="cancelled">Cancelled</option></select></article>)}</div></section>
        <section className="admin-panel"><div className="review-heading"><div><span className="section-kicker">05 · COMMUNITY LISTINGS</span><h2>Review resale tickets</h2></div><select value={ticketFilter} onChange={(event) => setTicketFilter(event.target.value)}><option value="pending">Pending</option><option value="active">Published</option><option value="rejected">Rejected</option><option value="sold">Sold</option><option value="all">All</option></select></div>
          {tickets.length === 0 && <p className="empty-admin">No ticket listings to show.</p>}
          <div className="admin-ticket-list">{tickets.map((ticket) => <article className="admin-ticket-row" key={ticket.id}><div><strong>{ticket.eventTitle} · {ticket.ticketType}</strong><span>{ticket.sellerName} · {ticket.quantity} × {money(ticket.price, ticket.currency)}</span><a href={`mailto:${encodeURIComponent(ticket.sellerEmail)}`}>{ticket.sellerEmail}</a></div><div className="admin-ticket-actions">{ticket.status !== 'active' && <button onClick={() => updateTicketStatus(ticket.id, 'active')}>Approve</button>}{ticket.status !== 'rejected' && <button onClick={() => updateTicketStatus(ticket.id, 'rejected')}>Reject</button>}{ticket.status === 'active' && <button onClick={() => updateTicketStatus(ticket.id, 'sold')}>Mark sold</button>}</div></article>)}</div>
        </section>
      </div>
    </div>
  </main>;
}

export default function EventApp() {
  const [page, setPage] = useState('home'); const [events, setEvents] = useState([]); const [venues, setVenues] = useState([]); const [loading, setLoading] = useState(true); const [error, setError] = useState(''); const [sampleData, setSampleData] = useState(false); const [query, setQuery] = useState(''); const [selectedEventSlug, setSelectedEventSlug] = useState(''); const [selectedVenueSlug, setSelectedVenueSlug] = useState(''); const [ticketSlug, setTicketSlug] = useState('');
  const loadData = useCallback(async () => {
    setLoading(true); setError('');
    try { const [eventData, venueData] = await Promise.all([api('/api/events'), api('/api/venues')]); setEvents(eventData.events); setVenues(venueData.venues); setSampleData(eventData.sampleData || venueData.sampleData); }
    catch (err) { setError(err.message); setEvents([]); setVenues([]); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { document.documentElement.lang = 'en'; document.title = 'Gather — Events, Venues & Tickets'; }, []);
  useEffect(() => { loadData(); }, [loadData]);
  function navigate(next) { setPage(next); if (next !== 'event') setSelectedEventSlug(''); if (next !== 'venue') setSelectedVenueSlug(''); if (next !== 'sell') setTicketSlug(''); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  function openEvent(slug) { setSelectedEventSlug(slug); setPage('event'); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  function openVenue(slug) { if (!slug) { setPage('venues'); } else { setSelectedVenueSlug(slug); setPage('venue'); } window.scrollTo({ top: 0, behavior: 'smooth' }); }
  function openSell(slug = '') { setTicketSlug(slug); setPage('sell'); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  return <div className="gather-app">
    <Header page={page} onPage={navigate} />
    {page === 'home' && <EventHome events={events} venues={venues} loading={loading} error={error} query={query} setQuery={setQuery} onEvent={openEvent} onVenue={openVenue} onRetry={loadData} sampleData={sampleData} />}
    {page === 'venues' && <VenueDirectory venues={venues} loading={loading} onOpen={openVenue} />}
    {page === 'event' && <EventDetail key={selectedEventSlug} slug={selectedEventSlug} onBack={() => navigate('home')} onSell={openSell} onVenue={openVenue} />}
    {page === 'venue' && <VenueDetail key={selectedVenueSlug} slug={selectedVenueSlug} onBack={() => navigate('venues')} onEvent={openEvent} />}
    {page === 'sell' && <TicketForm events={events} selectedSlug={ticketSlug} onDone={loadData} onBack={() => navigate(ticketSlug ? 'event' : 'home')} />}
    {page === 'owner' && <OwnerPage onHome={() => navigate('home')} />}
    {page === 'admin' && <AdminPage onHome={() => navigate('home')} onRefresh={loadData} />}
    <footer className="event-footer"><Brand onClick={() => navigate('home')} /><div><span>Good places. Good plans. Great people.</span><small>Events are published by the team. Resale tickets are reviewed before listing. Payment and ticket transfer happen directly between individuals.</small></div><span>© {new Date().getFullYear()} Gather</span></footer>
  </div>;
}
