import { useCallback, useEffect, useMemo, useState } from 'react';

const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const shortDate = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' });
const fullDate = new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
const monthFormat = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' });

function dateFromKey(key) {
  return new Date(`${key}T12:00:00`);
}

function dateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function firstDayKey() {
  return dateKey(new Date());
}

async function api(url, options = {}) {
  const response = await fetch(url, {
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || 'Please try again.');
  return data;
}

function Mark({ kind = 'check' }) {
  if (kind === 'spark') return <span className="spark" aria-hidden="true">✳</span>;
  if (kind === 'arrow') return <span aria-hidden="true">↗</span>;
  return <svg viewBox="0 0 20 20" aria-hidden="true"><path d="m4.5 10.4 3.5 3.4 7.5-7.7" /></svg>;
}

function Header({ onPortal, onBrowse, page, owner }) {
  return <>
    <div className="announcement"><Mark kind="spark" /> A better way to book the day <span className="announcement-dot">·</span> Real dates, from real venues</div>
    <header className="site-header">
      <button className="wordmark" onClick={onBrowse} aria-label="Gather home"><span className="wordmark-icon"><i /><i /><i /><i /></span>gather<span className="wordmark-period">.</span></button>
      <nav className="main-nav" aria-label="Main navigation">
        <a href="#venues" onClick={onBrowse}>Find a venue</a>
        <a href="#how-it-works" onClick={onBrowse}>How it works</a>
      </nav>
      <button className="owner-link" onClick={page === 'portal' ? onBrowse : onPortal}>
        <span className="owner-link-icon">{owner ? '●' : '↗'}</span>{owner ? 'Your calendar' : 'List your venue'}
      </button>
    </header>
  </>;
}

function SearchBar({ values, onChange, onSearch }) {
  return <form className="search-bar" onSubmit={(event) => { event.preventDefault(); onSearch(); }}>
    <label className="search-field search-location">
      <span className="field-icon location-pin">⌖</span>
      <span className="field-content"><span className="field-label">Where</span><input value={values.city} onChange={(event) => onChange({ ...values, city: event.target.value })} placeholder="City or region" aria-label="City or region" /></span>
    </label>
    <span className="field-divider" />
    <label className="search-field search-date">
      <span className="field-icon calendar-icon">▦</span>
      <span className="field-content"><span className="field-label">When</span><input type="date" min={firstDayKey()} value={values.date} onChange={(event) => onChange({ ...values, date: event.target.value })} aria-label="Event date" /></span>
    </label>
    <span className="field-divider" />
    <label className="search-field search-guests">
      <span className="field-icon guest-icon">♙</span>
      <span className="field-content"><span className="field-label">Guests</span><select value={values.guests} onChange={(event) => onChange({ ...values, guests: event.target.value })} aria-label="Number of guests"><option value="">Any size</option><option value="30">30+</option><option value="50">50+</option><option value="75">75+</option><option value="100">100+</option><option value="150">150+</option></select></span>
    </label>
    <button className="search-submit" type="submit"><span className="search-glass">⌕</span><span>Find a venue</span></button>
  </form>;
}

function VenueCard({ venue, onOpen, index }) {
  const dates = venue.availableDates.slice(0, 3);
  return <article className="venue-card" style={{ '--card-index': index }}>
    <button className="venue-image-button" onClick={() => onOpen(venue)} aria-label={`View ${venue.name} availability`}>
      <img className="venue-image" src={venue.imageUrl} alt={`${venue.name} event space`} loading={index > 1 ? 'lazy' : 'eager'} />
      <span className="image-tag">{venue.venueType}</span>
      <span className="favorite-button" aria-label="Save venue">♡</span>
    </button>
    <div className="venue-info">
      <div className="venue-heading"><div><h3>{venue.name}</h3><p className="venue-location">{venue.city}, {venue.region}</p></div><span className="rating"><span>★</span> 4.9</span></div>
      <div className="venue-meta"><span>{venue.capacity} guests</span><span className="meta-separator">·</span><span>From {money.format(venue.startingPrice)}</span></div>
      <div className="availability-row"><span className="availability-title">Open dates</span>
        {dates.length ? <div className="date-pills">{dates.map((date) => <button key={date} className="date-pill" onClick={() => onOpen(venue, date)}>{shortDate.format(dateFromKey(date))}</button>)}</div> : <span className="no-dates">Check back soon</span>}
      </div>
      <button className="card-link" onClick={() => onOpen(venue)}>See availability <Mark kind="arrow" /></button>
    </div>
  </article>;
}

function VenueDialog({ venue, selectedDate, onClose }) {
  if (!venue) return null;
  const available = new Set(venue.availableDates);
  const focusDate = selectedDate && available.has(selectedDate) ? dateFromKey(selectedDate) : venue.availableDates[0] ? dateFromKey(venue.availableDates[0]) : new Date();
  const current = new Date(focusDate.getFullYear(), focusDate.getMonth(), 1);
  const startOffset = (current.getDay() + 6) % 7;
  const daysInMonth = new Date(current.getFullYear(), current.getMonth() + 1, 0).getDate();
  const days = [...Array(startOffset).fill(null), ...Array.from({ length: daysInMonth }, (_, index) => index + 1)];
  const activeDate = selectedDate && available.has(selectedDate) ? selectedDate : venue.availableDates[0];
  return <div className="modal-scrim" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <section className="venue-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <button className="modal-close" onClick={onClose} aria-label="Close">×</button>
      <div className="modal-cover"><img src={venue.imageUrl} alt="" /></div>
      <div className="modal-body">
        <p className="eyebrow">{venue.venueType} <span>·</span> {venue.city}, {venue.region}</p>
        <h2 id="modal-title">{venue.name}</h2>
        <p className="modal-description">{venue.description}</p>
        <div className="modal-stats"><span><strong>{venue.capacity}</strong> guest capacity</span><span><strong>{money.format(venue.startingPrice)}</strong> starting price</span></div>
        <div className="calendar-heading"><div><span className="field-label">Live availability</span><strong>{monthFormat.format(current)}</strong></div><span className="live-label"><i /> Updated by venue</span></div>
        <div className="mini-calendar"><div className="calendar-weekdays">{['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, index) => <span key={`${day}${index}`}>{day}</span>)}</div><div className="calendar-days">{days.map((day, index) => {
          if (!day) return <span key={`empty-${index}`} />;
          const key = dateKey(new Date(current.getFullYear(), current.getMonth(), day));
          const isPast = key < firstDayKey();
          const isAvailable = available.has(key);
          return <span key={key} className={`mini-day ${isAvailable ? 'is-open' : ''} ${isPast ? 'is-past' : ''} ${key === activeDate ? 'is-selected' : ''}`} title={isAvailable ? `${fullDate.format(dateFromKey(key))} available` : undefined}>{day}</span>;
        })}</div></div>
        <div className="calendar-key"><span><i className="key-open" />Available</span><span><i className="key-closed" />Not listed</span></div>
        <div className="modal-footer"><div>{activeDate ? <><span className="field-label">A date that works?</span><strong>{fullDate.format(dateFromKey(activeDate))}</strong></> : <><span className="field-label">No open dates listed this month</span><strong>Ask the venue about another date</strong></>}</div><button className="button button-dark" onClick={() => window.location.href = `mailto:?subject=${encodeURIComponent(`Question about ${venue.name}`)}&body=${encodeURIComponent(`Hi, I found ${venue.name} on Gather and would love to learn more about ${activeDate || 'your available dates'}.`)}`}>Ask about this date <Mark kind="arrow" /></button></div>
      </div>
    </section>
  </div>;
}

function LoginView({ sampleData, onLogin, onBack }) {
  const [email, setEmail] = useState(sampleData ? 'owner@gather.demo' : '');
  const [password, setPassword] = useState(sampleData ? 'demo1234' : '');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(event) {
    event.preventDefault();
    setError('');
    setBusy(true);
    try { await onLogin(email, password); } catch (err) { setError(err.message); } finally { setBusy(false); }
  }
  return <main className="portal-shell">
    <section className="portal-intro"><button className="back-link" onClick={onBack}>← Back to venues</button><div className="portal-copy"><span className="portal-mark">g.</span><span className="eyebrow">FOR VENUE OWNERS</span><h1>Your calendar.<br /><em>Your call.</em></h1><p>Keep your open dates up to date, and help the right people find a date that works.</p><div className="portal-note"><Mark /> <span>Changes appear on your public listing as soon as you save.</span></div></div><span className="portal-foot">Made for the good days.</span></section>
    <section className="portal-form-wrap"><form className="login-card" onSubmit={submit}><span className="eyebrow">WELCOME BACK</span><h2>Sign in to your venue</h2><p className="form-subtitle">Manage availability for your space.</p>
      <label className="input-label">Email address<input type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} required placeholder="you@yourvenue.com" /></label>
      <label className="input-label">Password<input type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required placeholder="Your password" /></label>
      {error && <p className="form-error" role="alert">{error}</p>}
      <button className="button button-dark login-submit" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'} <Mark kind="arrow" /></button>
      {sampleData && <div className="demo-login"><span className="demo-dot" /><div><strong>Preview account</strong><span>Sample data for exploring the calendar.</span></div><button type="button" onClick={() => { setEmail('owner@gather.demo'); setPassword('demo1234'); }}>Fill details</button></div>}
    </form></section>
  </main>;
}

function OwnerCalendar({ owner, sampleData, onBack, onLogout }) {
  const [month, setMonth] = useState(() => { const date = new Date(); date.setDate(1); return date; });
  const [dateMap, setDateMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState('');
  const [message, setMessage] = useState('');
  const loadDates = useCallback(async () => {
    setLoading(true);
    try {
      const from = dateKey(new Date(month.getFullYear(), month.getMonth(), 1));
      const to = dateKey(new Date(month.getFullYear(), month.getMonth() + 1, 0));
      const result = await api(`/api/owner/availability?from=${from}&to=${to}`);
      setDateMap(Object.fromEntries(result.dates.map((item) => [item.date, item.status])));
    } catch { setDateMap({}); } finally { setLoading(false); }
  }, [month]);
  useEffect(() => { loadDates(); }, [loadDates]);

  const calendarDays = useMemo(() => {
    const offset = (month.getDay() + 6) % 7;
    const count = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
    return [...Array(offset).fill(null), ...Array.from({ length: count }, (_, index) => index + 1)];
  }, [month]);

  async function toggleDate(date) {
    if (date < firstDayKey()) return;
    const status = dateMap[date] === 'open' ? 'blocked' : 'open';
    setSaving(date);
    setMessage('');
    try {
      await api('/api/owner/availability', { method: 'PUT', body: JSON.stringify({ date, status }) });
      setDateMap((current) => ({ ...current, [date]: status }));
      setMessage(status === 'open' ? `${shortDate.format(dateFromKey(date))} is now open on your listing.` : `${shortDate.format(dateFromKey(date))} has been removed from your open dates.`);
    } catch (error) { setMessage(error.message); }
    finally { setSaving(''); }
  }

  function changeMonth(delta) {
    setMonth((current) => new Date(current.getFullYear(), current.getMonth() + delta, 1));
  }

  return <main className="owner-page">
    <section className="owner-top"><div><span className="eyebrow">VENUE PORTAL</span><h1>Good morning, <em>{owner.venueName || 'venue partner'}.</em></h1><p>Your availability, at a glance. Mark the dates you can host.</p></div><div className="owner-top-actions"><button className="button button-outline" onClick={onBack}>View public listing <Mark kind="arrow" /></button><button className="text-button" onClick={onLogout}>Sign out</button></div></section>
    {sampleData && <div className="sample-banner"><span className="demo-dot" /> Preview mode · Dates you change are only saved for this running demo.</div>}
    <section className="calendar-panel">
      <div className="calendar-panel-header"><div><span className="eyebrow">YOUR AVAILABILITY</span><h2>{monthFormat.format(month)}</h2></div><div className="month-controls"><button onClick={() => changeMonth(-1)} aria-label="Previous month">←</button><button onClick={() => changeMonth(1)} aria-label="Next month">→</button></div></div>
      <div className="calendar-legend"><span><i className="key-open" />Open for inquiries</span><span><i className="key-closed" />Not available</span><span className="calendar-hint">Click a future date to update it</span></div>
      <div className="owner-calendar"><div className="owner-weekdays">{['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((day) => <span key={day}>{day}</span>)}</div><div className="owner-days">{calendarDays.map((day, index) => {
        if (!day) return <span className="owner-day empty" key={`empty-${index}`} />;
        const date = dateKey(new Date(month.getFullYear(), month.getMonth(), day));
        const past = date < firstDayKey();
        const status = dateMap[date];
        return <button key={date} disabled={past || saving === date} className={`owner-day ${status === 'open' ? 'day-open' : status === 'blocked' ? 'day-blocked' : ''} ${past ? 'day-past' : ''}`} onClick={() => toggleDate(date)}>
          <span className="owner-day-number">{day}</span>{!past && <span className="day-status">{saving === date ? 'Saving…' : status === 'open' ? 'Open' : status === 'blocked' ? 'Unavailable' : 'Set availability'}</span>}
        </button>;
      })}</div></div>
      {loading && <div className="calendar-loading">Loading availability…</div>}
      {message && <div className="calendar-message" role="status">{message}</div>}
      <div className="calendar-bottom"><div><strong>How it works</strong><p>Open dates show up right away in search. Dates left unlisted stay hidden from couples browsing your venue.</p></div><div className="listing-preview"><span className="listing-check"><Mark /></span><span><strong>Your public listing</strong><small>Availability stays in sync</small></span><span className="listing-arrow">↗</span></div></div>
    </section>
  </main>;
}

export default function App() {
  const [page, setPage] = useState('home');
  const [venues, setVenues] = useState([]);
  const [sampleData, setSampleData] = useState(false);
  const [search, setSearch] = useState({ city: '', date: '', guests: '' });
  const [filters, setFilters] = useState({ city: '', date: '', guests: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedVenue, setSelectedVenue] = useState(null);
  const [selectedDate, setSelectedDate] = useState('');
  const [owner, setOwner] = useState(null);

  const loadVenues = useCallback(async () => {
    setLoading(true);
    setError('');
    const params = new URLSearchParams();
    if (filters.city) params.set('city', filters.city);
    if (filters.date) params.set('date', filters.date);
    if (filters.guests) params.set('guests', filters.guests);
    try {
      const result = await api(`/api/venues${params.size ? `?${params}` : ''}`);
      setVenues(result.venues);
      setSampleData(result.sampleData);
    } catch (loadError) { setError(loadError.message); }
    finally { setLoading(false); }
  }, [filters]);

  useEffect(() => { loadVenues(); }, [loadVenues]);
  useEffect(() => { api('/api/auth/session').then((result) => setOwner(result.owner)).catch(() => {}); }, []);

  function searchNow() {
    setFilters({ city: search.city.trim(), date: search.date, guests: search.guests });
    document.getElementById('venues')?.scrollIntoView({ behavior: 'smooth' });
  }

  async function login(email, password) {
    const result = await api('/api/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
    setOwner(result.owner);
    setPage('portal');
  }

  async function logout() {
    await api('/api/auth/logout', { method: 'POST', body: '{}' });
    setOwner(null);
    setPage('home');
    loadVenues();
  }

  function openVenue(venue, date = '') {
    setSelectedVenue(venue);
    setSelectedDate(date);
  }

  return <div className="app-shell">
    <Header onPortal={() => setPage(owner ? 'portal' : 'login')} onBrowse={() => setPage('home')} page={page} owner={owner} />
    {page === 'login' && <LoginView sampleData={sampleData} onLogin={login} onBack={() => setPage('home')} />}
    {page === 'portal' && owner && <OwnerCalendar owner={owner} sampleData={sampleData} onBack={() => { setPage('home'); loadVenues(); }} onLogout={logout} />}
    {page === 'portal' && !owner && <LoginView sampleData={sampleData} onLogin={login} onBack={() => setPage('home')} />}
    {page === 'home' && <>
      <main>
        <section className="hero">
          <div className="hero-sun" />
          <div className="hero-inner">
            <div className="hero-copy"><span className="eyebrow hero-eyebrow"><Mark kind="spark" /> THE VENUE FINDER THAT GETS TO THE DATE</span>
              <h1>Find your place.<br /><em>Then pick your date.</em></h1>
              <p>Beautiful spaces with real availability. No waiting weeks to find out your date is already taken.</p>
            </div>
            <div className="hero-art" aria-hidden="true"><div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" /><span className="art-spark spark-one">✳</span><span className="art-spark spark-two">✳</span><div className="art-sticker"><span>GOOD<br />DATES<br /><i>ahead</i></span></div><div className="art-line" /></div>
            <SearchBar values={search} onChange={setSearch} onSearch={searchNow} />
            <div className="hero-foot"><span><span className="avatar-stack"><i>J</i><i>M</i><i>A</i></span>For the days worth gathering for</span><span>Availability, straight from the venue <span className="foot-check"><Mark /></span></span></div>
          </div>
        </section>
        <section className="trust-row"><span>Made for celebrations big and small</span><div><span>WEDDINGS</span><i>✳</i><span>GATHERINGS</span><i>✳</i><span>WORK EVENTS</span><i>✳</i><span>THE IN-BETWEEN</span></div></section>
        <section className="listing-section" id="venues">
          <div className="section-heading"><div><span className="eyebrow">GOOD SPACES, OPEN DATES</span><h2>{filters.date ? <>Available on <em>{shortDate.format(dateFromKey(filters.date))}</em></> : <>Find a place to <em>come together.</em></>}</h2><p>{filters.city || filters.guests ? 'A few lovely places that fit what you’re looking for.' : 'Browse spaces that keep their calendars up to date.'}</p></div><div className="section-controls"><button className="filter-button" onClick={() => { setSearch({ city: '', date: '', guests: '' }); setFilters({ city: '', date: '', guests: '' }); }}>↻ <span>Reset search</span></button><span className="results-count">{loading ? '…' : `${venues.length} ${venues.length === 1 ? 'space' : 'spaces'}`}</span></div></div>
          {sampleData && <div className="sample-ribbon"><span className="demo-dot" /> PREVIEW MODE <span>Sample venues and availability help you explore the experience.</span></div>}
          {error && <div className="error-panel"><span>We couldn’t load venue availability.</span><button className="text-button" onClick={loadVenues}>Try again</button></div>}
          {loading && <div className="venue-grid loading-grid">{[1, 2, 3, 4].map((item) => <div className="skeleton-card" key={item}><div /><span /><span /></div>)}</div>}
          {!loading && !error && venues.length > 0 && <div className="venue-grid">{venues.map((venue, index) => <VenueCard key={venue.id} venue={venue} onOpen={openVenue} index={index} />)}</div>}
          {!loading && !error && venues.length === 0 && <div className="empty-results"><span className="empty-mark">✳</span><h3>No venues found for those details</h3><p>Try another date or give the guest count a little wiggle room.</p><button className="button button-outline" onClick={() => { setSearch({ city: '', date: '', guests: '' }); setFilters({ city: '', date: '', guests: '' }); }}>See all venues</button></div>}
          {!loading && venues.length > 0 && <div className="browse-more"><span>Still dreaming? There are more lovely places out there.</span><button onClick={() => { setSearch({ city: '', date: '', guests: '' }); setFilters({ city: '', date: '', guests: '' }); }}>Clear filters <span>↗</span></button></div>}
        </section>
        <section className="how-section" id="how-it-works"><div className="how-copy"><span className="eyebrow">NO MORE MAYBE</span><h2>From “is it free?”<br />to <em>“it’s happening.”</em></h2><p>Every open date comes straight from the venue. Find the place, see the date, make the day yours.</p></div><div className="how-steps"><article><span>01</span><div><h3>Find your kind of place</h3><p>Search by city, guest count, and the date that matters.</p></div><i>⌕</i></article><article><span>02</span><div><h3>See what’s actually open</h3><p>Availability is updated by the people who know their calendar best.</p></div><i>▦</i></article><article><span>03</span><div><h3>Start planning the good part</h3><p>Reach out to the venue with a date already in mind.</p></div><i>↗</i></article></div></section>
        <section className="owner-cta"><div><span className="eyebrow">A NOTE TO VENUE OWNERS</span><h2>Your calendar is a <em>good first hello.</em></h2><p>Keep your dates current. Let the right people find their way to your door.</p></div><button className="button button-light" onClick={() => setPage(owner ? 'portal' : 'login')}>Manage your availability <Mark kind="arrow" /></button><span className="cta-spark">✳</span></section>
      </main>
      <footer className="site-footer"><button className="wordmark" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}><span className="wordmark-icon"><i /><i /><i /><i /></span>gather<span className="wordmark-period">.</span></button><span>Made for the days worth gathering for.</span><span>© 2026 Gather</span></footer>
    </>}
    <VenueDialog venue={selectedVenue} selectedDate={selectedDate} onClose={() => setSelectedVenue(null)} />
  </div>;
}
