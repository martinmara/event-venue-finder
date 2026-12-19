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

function readSavedVenues() {
  try {
    const saved = JSON.parse(window.localStorage.getItem('gather:saved-venues') || '[]');
    return Array.isArray(saved) ? saved.map(String) : [];
  } catch {
    return [];
  }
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

function VenueCard({ venue, onOpen, index, isSaved, onToggleSaved }) {
  const dates = venue.availableDates.slice(0, 3);
  return <article className="venue-card" style={{ '--card-index': index }}>
    <div className="venue-media">
      <button className="venue-image-button" onClick={() => onOpen(venue)} aria-label={`View ${venue.name} availability`}>
        <img className="venue-image" src={venue.imageUrl} alt={`${venue.name} event space`} loading={index > 1 ? 'lazy' : 'eager'} />
        <span className="image-tag">{venue.venueType}</span>
      </button>
      <button type="button" className={`favorite-button ${isSaved ? 'is-saved' : ''}`} onClick={() => onToggleSaved(venue.id)} aria-label={isSaved ? `Remove ${venue.name} from saved venues` : `Save ${venue.name}`} aria-pressed={isSaved}>{isSaved ? '♥' : '♡'}</button>
      {dates.length > 0 && <span className="open-date-badge"><i /> {dates.length} open {dates.length === 1 ? 'date' : 'dates'}</span>}
    </div>
    <div className="venue-info">
      <div className="venue-heading"><div><h3>{venue.name}</h3><p className="venue-location">{venue.city}, {venue.region}</p></div></div>
      <div className="venue-meta"><span>{venue.capacity} guests</span><span className="meta-separator">·</span><span>From {money.format(venue.startingPrice)}</span></div>
      <div className="availability-row"><span className="availability-title">Open dates</span>
        {dates.length ? <div className="date-pills">{dates.map((date) => <button key={date} className="date-pill" onClick={() => onOpen(venue, date)}>{shortDate.format(dateFromKey(date))}</button>)}</div> : <span className="no-dates">Check back soon</span>}
      </div>
      <button className="card-link" onClick={() => onOpen(venue)}>See availability <Mark kind="arrow" /></button>
    </div>
  </article>;
}

function BookingRequestForm({ venue, eventDate }) {
  const [details, setDetails] = useState({ contactName: '', contactEmail: '', eventType: 'Wedding', guestCount: '', notes: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(null);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const result = await api(`/api/venues/${encodeURIComponent(venue.slug)}/requests`, {
        method: 'POST',
        body: JSON.stringify({ ...details, eventDate, guestCount: Number(details.guestCount) }),
      });
      setSubmitted(result);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  if (submitted) return <div className="request-success" role="status">
    <span className="success-mark"><Mark /></span>
    <div><strong>Your request is in.</strong><p>{submitted.sampleData ? 'Saved for this preview session.' : 'The venue can now review it in their owner dashboard.'}</p></div>
    <button type="button" className="text-button" onClick={() => setSubmitted(null)}>Send another</button>
  </div>;

  return <form className="request-form" onSubmit={submit}>
    <div className="request-form-heading"><div><span className="eyebrow">A GOOD FIRST NOTE</span><h3>Request this date</h3></div><span className="request-date-chip">{shortDate.format(dateFromKey(eventDate))}</span></div>
    <div className="request-fields">
      <label className="input-label">Your name<input value={details.contactName} onChange={(event) => setDetails({ ...details, contactName: event.target.value })} required minLength="2" maxLength="160" autoComplete="name" placeholder="Alex Morgan" /></label>
      <label className="input-label">Email address<input type="email" value={details.contactEmail} onChange={(event) => setDetails({ ...details, contactEmail: event.target.value })} required maxLength="190" autoComplete="email" placeholder="alex@example.com" /></label>
      <label className="input-label">What are you planning?<select value={details.eventType} onChange={(event) => setDetails({ ...details, eventType: event.target.value })}><option>Wedding</option><option>Birthday</option><option>Private dinner</option><option>Corporate event</option><option>Other</option></select></label>
      <label className="input-label">Guests<input type="number" min="1" max={venue.capacity} value={details.guestCount} onChange={(event) => setDetails({ ...details, guestCount: event.target.value })} required placeholder={`Up to ${venue.capacity}`} /></label>
    </div>
    <label className="input-label request-notes">A little more about your day <span className="optional-label">Optional</span><textarea value={details.notes} onChange={(event) => setDetails({ ...details, notes: event.target.value })} maxLength="2000" rows="3" placeholder="Tell the venue what you have in mind…" /></label>
    {error && <p className="form-error" role="alert">{error}</p>}
    <button className="button button-dark request-submit" disabled={busy}>{busy ? 'Sending request…' : 'Send request'} <Mark kind="arrow" /></button>
    <p className="request-privacy">This is a request, not a confirmed booking. The venue will follow up by email.</p>
  </form>;
}

function VenueDialog({ venue, selectedDate, onClose }) {
  const [current, setCurrent] = useState(() => {
    const focusDate = selectedDate ? dateFromKey(selectedDate) : venue?.availableDates?.[0] ? dateFromKey(venue.availableDates[0]) : new Date();
    return new Date(focusDate.getFullYear(), focusDate.getMonth(), 1);
  });
  const [activeDate, setActiveDate] = useState(selectedDate || venue?.availableDates?.[0] || '');
  const [requestOpen, setRequestOpen] = useState(false);

  useEffect(() => {
    if (!venue) return;
    const dates = new Set(venue.availableDates);
    const preferredDate = selectedDate && dates.has(selectedDate) ? selectedDate : [...dates].sort()[0] || '';
    const focusDate = preferredDate ? dateFromKey(preferredDate) : new Date();
    setActiveDate(preferredDate);
    setCurrent(new Date(focusDate.getFullYear(), focusDate.getMonth(), 1));
    setRequestOpen(false);
  }, [venue?.id, selectedDate]);

  if (!venue) return null;
  const available = new Set(venue.availableDates);
  const startOffset = (current.getDay() + 6) % 7;
  const daysInMonth = new Date(current.getFullYear(), current.getMonth() + 1, 0).getDate();
  const days = [...Array(startOffset).fill(null), ...Array.from({ length: daysInMonth }, (_, index) => index + 1)];
  const monthNumber = (date) => date.getFullYear() * 12 + date.getMonth();
  const minMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  const endOfWindow = new Date();
  endOfWindow.setDate(endOfWindow.getDate() + 119);
  const maxMonth = new Date(endOfWindow.getFullYear(), endOfWindow.getMonth(), 1);
  const changeMonth = (delta) => setCurrent((month) => new Date(month.getFullYear(), month.getMonth() + delta, 1));
  return <div className="modal-scrim" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <section className="venue-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <button className="modal-close" onClick={onClose} aria-label="Close">×</button>
      <div className="modal-cover"><img src={venue.imageUrl} alt="" /></div>
      <div className="modal-body">
        <p className="eyebrow">{venue.venueType} <span>·</span> {venue.city}, {venue.region}</p>
        <h2 id="modal-title">{venue.name}</h2>
        <p className="modal-description">{venue.description}</p>
        <div className="modal-stats"><span><strong>{venue.capacity}</strong> guest capacity</span><span><strong>{money.format(venue.startingPrice)}</strong> starting price</span></div>
        <div className="calendar-heading"><div><span className="field-label">Live availability</span><strong>{available.size ? `${available.size} dates listed` : 'No open dates listed'}</strong></div><span className="live-label"><i /> Updated by venue</span></div>
        <div className="calendar-month-switch"><button type="button" onClick={() => changeMonth(-1)} disabled={monthNumber(current) <= monthNumber(minMonth)} aria-label="Previous month">←</button><strong>{monthFormat.format(current)}</strong><button type="button" onClick={() => changeMonth(1)} disabled={monthNumber(current) >= monthNumber(maxMonth)} aria-label="Next month">→</button></div>
        <div className="mini-calendar"><div className="calendar-weekdays">{['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, index) => <span key={`${day}${index}`}>{day}</span>)}</div><div className="calendar-days">{days.map((day, index) => {
          if (!day) return <span key={`empty-${index}`} />;
          const key = dateKey(new Date(current.getFullYear(), current.getMonth(), day));
          const isPast = key < firstDayKey();
          const isAvailable = available.has(key);
          const className = `mini-day ${isAvailable ? 'is-open' : ''} ${isPast ? 'is-past' : ''} ${key === activeDate ? 'is-selected' : ''}`;
          return isAvailable && !isPast
            ? <button type="button" key={key} className={className} onClick={() => setActiveDate(key)} aria-label={`${fullDate.format(dateFromKey(key))} available`} aria-pressed={key === activeDate}>{day}</button>
            : <span key={key} className={className}>{day}</span>;
        })}</div></div>
        <div className="calendar-key"><span><i className="key-open" />Available</span><span><i className="key-closed" />Not listed</span></div>
        <div className="modal-footer"><div>{activeDate ? <><span className="field-label">A date that works?</span><strong>{fullDate.format(dateFromKey(activeDate))}</strong></> : <><span className="field-label">No open dates listed</span><strong>Ask the venue about another date</strong></>}</div><button className="button button-dark" disabled={!activeDate} onClick={() => setRequestOpen((open) => !open)}>{requestOpen ? 'Close request form' : 'Request this date'} <Mark kind="arrow" /></button></div>
        {requestOpen && activeDate && <BookingRequestForm key={`${venue.id}-${activeDate}`} venue={venue} eventDate={activeDate} />}
      </div>
    </section>
  </div>;
}

function AuthView({ sampleData, onLogin, onRegister, onBack, onModeChange, initialMode = 'login' }) {
  const [mode, setMode] = useState(initialMode);
  const showDemoCredentials = sampleData && initialMode === 'login';
  const [details, setDetails] = useState({
    email: showDemoCredentials ? 'owner@gather.demo' : '', password: showDemoCredentials ? 'demo1234' : '', passwordConfirm: '',
    venueName: '', city: '', region: '', venueType: 'Garden & greenhouse', capacity: '', startingPrice: '', description: '',
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  function changeMode(nextMode) {
    setMode(nextMode);
    setError('');
    onModeChange(nextMode);
  }
  async function submit(event) {
    event.preventDefault();
    setError('');
    if (mode === 'register' && details.password !== details.passwordConfirm) {
      setError('Your passwords do not match.');
      return;
    }
    setBusy(true);
    try {
      if (mode === 'register') await onRegister({ ...details, capacity: Number(details.capacity), startingPrice: Number(details.startingPrice) });
      else await onLogin(details.email, details.password);
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  }
  return <main className="portal-shell">
    <section className="portal-intro"><button className="back-link" onClick={onBack}>← Back to venues</button><div className="portal-copy"><span className="portal-mark">g.</span><span className="eyebrow">THE OWNER STUDIO</span><h1>Make room for<br /><em>what’s next.</em></h1><p>Keep your calendar current, meet great clients, and make your venue page yours.</p><div className="portal-note"><Mark /> <span>Your open dates appear in search as soon as you save.</span></div></div><span className="portal-foot">A thoughtful home for your venue.</span></section>
    <section className="portal-form-wrap"><form className={`login-card auth-card ${mode === 'register' ? 'is-registering' : ''}`} onSubmit={submit}>
      <span className="eyebrow">{mode === 'register' ? 'START YOUR VENUE PAGE' : 'WELCOME BACK'}</span>
      <h2>{mode === 'register' ? 'Create your owner account' : 'Sign in to your venue'}</h2>
      <p className="form-subtitle">{mode === 'register' ? 'Your account and first listing are set up together.' : 'Manage your availability, requests, and venue details.'}</p>
      <div className="auth-switch" role="tablist" aria-label="Account access">
        <button type="button" role="tab" aria-selected={mode === 'login'} className={mode === 'login' ? 'is-active' : ''} onClick={() => changeMode('login')}>Sign in</button>
        <button type="button" role="tab" aria-selected={mode === 'register'} className={mode === 'register' ? 'is-active' : ''} onClick={() => changeMode('register')}>Create account</button>
      </div>
      {mode === 'register' && <>
        <div className="auth-form-section"><span className="auth-step">01</span><strong>Your venue</strong></div>
        <label className="input-label">Venue name<input value={details.venueName} onChange={(event) => setDetails({ ...details, venueName: event.target.value })} required minLength="3" maxLength="180" autoComplete="organization" placeholder="The Willow House" /></label>
        <div className="auth-field-pair"><label className="input-label">City<input value={details.city} onChange={(event) => setDetails({ ...details, city: event.target.value })} required minLength="2" maxLength="120" placeholder="Brooklyn" /></label><label className="input-label">State or region<input value={details.region} onChange={(event) => setDetails({ ...details, region: event.target.value })} required minLength="2" maxLength="120" placeholder="New York" /></label></div>
        <div className="auth-field-pair"><label className="input-label">Space style<select value={details.venueType} onChange={(event) => setDetails({ ...details, venueType: event.target.value })}><option>Garden & greenhouse</option><option>Barn & estate</option><option>Loft & studio</option><option>Coastal & outdoor</option><option>Restaurant</option><option>Hotel</option><option>Other</option></select></label><label className="input-label">Guest capacity<input type="number" min="1" max="9999" value={details.capacity} onChange={(event) => setDetails({ ...details, capacity: event.target.value })} required placeholder="120" /></label></div>
        <label className="input-label">Starting price (USD)<input type="number" min="1" max="2000000" value={details.startingPrice} onChange={(event) => setDetails({ ...details, startingPrice: event.target.value })} required placeholder="2500" /></label>
        <label className="input-label">A little about your space<textarea value={details.description} onChange={(event) => setDetails({ ...details, description: event.target.value })} required minLength="20" maxLength="2000" rows="3" placeholder="What makes your venue a lovely place to gather?" /></label>
        <div className="auth-form-section"><span className="auth-step">02</span><strong>Your sign-in</strong></div>
      </>}
      <label className="input-label">Email address<input type="email" autoComplete="email" value={details.email} onChange={(event) => setDetails({ ...details, email: event.target.value })} required maxLength="190" placeholder="you@yourvenue.com" /></label>
      <label className="input-label">Password<input type="password" autoComplete={mode === 'register' ? 'new-password' : 'current-password'} value={details.password} onChange={(event) => setDetails({ ...details, password: event.target.value })} required minLength={mode === 'register' ? 10 : 1} maxLength="128" placeholder={mode === 'register' ? 'At least 10 characters' : 'Your password'} /></label>
      {mode === 'register' && <>
        <label className="input-label">Confirm password<input type="password" autoComplete="new-password" value={details.passwordConfirm} onChange={(event) => setDetails({ ...details, passwordConfirm: event.target.value })} required minLength="10" maxLength="128" placeholder="Type it again" /></label>
        <p className="auth-helper">Use at least 10 characters. Your password is stored as a secure hash.</p>
      </>}
      {error && <p className="form-error" role="alert">{error}</p>}
      <button className="button button-dark login-submit" disabled={busy}>{busy ? (mode === 'register' ? 'Creating your account…' : 'Signing in…') : (mode === 'register' ? 'Create account & listing' : 'Sign in')} <Mark kind="arrow" /></button>
      {sampleData && mode === 'login' && <div className="demo-login"><span className="demo-dot" /><div><strong>Preview account</strong><span>Sample data for exploring the calendar.</span></div><button type="button" onClick={() => setDetails({ ...details, email: 'owner@gather.demo', password: 'demo1234' })}>Fill details</button></div>}
      {mode === 'register' && sampleData && <p className="preview-note">Preview accounts last only while this demo server is running.</p>}
    </form></section>
  </main>;
}

function OwnerProfileForm({ owner, onOwnerUpdate, onBack }) {
  const [profile, setProfile] = useState(() => ({ ...(owner.venue || {}) }));
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  useEffect(() => { setProfile({ ...(owner.venue || {}) }); }, [owner.venue]);

  async function save(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const result = await api('/api/owner/profile', {
        method: 'PUT',
        body: JSON.stringify({ ...profile, capacity: Number(profile.capacity), startingPrice: Number(profile.startingPrice) }),
      });
      setProfile(result.owner.venue);
      onOwnerUpdate(result.owner);
      setNotice('Your venue details are saved.');
    } catch (saveError) { setError(saveError.message); }
    finally { setBusy(false); }
  }

  return <section className="profile-panel" id="venue-profile">
    <div className="profile-panel-heading"><div><span className="eyebrow">YOUR PUBLIC LISTING</span><h2>Venue profile</h2><p>Keep your listing details current so guests know what to expect.</p></div><button type="button" onClick={onBack} className="profile-public-link">Preview public listing <Mark kind="arrow" /></button></div>
    <form className="profile-form" onSubmit={save}>
      <label className="input-label">Venue name<input value={profile.name || ''} onChange={(event) => setProfile({ ...profile, name: event.target.value })} required minLength="3" maxLength="180" /></label>
      <div className="auth-field-pair"><label className="input-label">City<input value={profile.city || ''} onChange={(event) => setProfile({ ...profile, city: event.target.value })} required minLength="2" maxLength="120" /></label><label className="input-label">State or region<input value={profile.region || ''} onChange={(event) => setProfile({ ...profile, region: event.target.value })} required minLength="2" maxLength="120" /></label></div>
      <div className="auth-field-pair"><label className="input-label">Space style<select value={profile.venueType || 'Other'} onChange={(event) => setProfile({ ...profile, venueType: event.target.value })}><option>Garden & greenhouse</option><option>Barn & estate</option><option>Loft & studio</option><option>Coastal & outdoor</option><option>Restaurant</option><option>Hotel</option><option>Other</option></select></label><label className="input-label">Guest capacity<input type="number" min="1" max="9999" value={profile.capacity || ''} onChange={(event) => setProfile({ ...profile, capacity: event.target.value })} required /></label></div>
      <label className="input-label">Starting price (USD)<input type="number" min="1" max="2000000" value={profile.startingPrice || ''} onChange={(event) => setProfile({ ...profile, startingPrice: event.target.value })} required /></label>
      <label className="input-label profile-description">About your space<textarea value={profile.description || ''} onChange={(event) => setProfile({ ...profile, description: event.target.value })} required minLength="20" maxLength="2000" rows="4" /></label>
      {error && <p className="form-error" role="alert">{error}</p>}
      {notice && <p className="profile-saved" role="status">✓ {notice}</p>}
      <button className="button button-dark" disabled={busy}>{busy ? 'Saving changes…' : 'Save venue profile'} <Mark kind="arrow" /></button>
    </form>
  </section>;
}

function OwnerCalendar({ owner, sampleData, onBack, onLogout, onOwnerUpdate }) {
  const [month, setMonth] = useState(() => { const date = new Date(); date.setDate(1); return date; });
  const [dateMap, setDateMap] = useState({});
  const [requests, setRequests] = useState([]);
  const [requestStatus, setRequestStatus] = useState('all');
  const [requestsLoading, setRequestsLoading] = useState(true);
  const [requestsError, setRequestsError] = useState('');
  const [requestSaving, setRequestSaving] = useState(null);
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

  const loadRequests = useCallback(async () => {
    setRequestsLoading(true);
    setRequestsError('');
    try {
      const result = await api(`/api/owner/requests?status=${requestStatus}`);
      setRequests(result.requests);
    } catch (error) {
      setRequestsError(error.message);
      setRequests([]);
    } finally {
      setRequestsLoading(false);
    }
  }, [requestStatus]);
  useEffect(() => { loadRequests(); }, [loadRequests]);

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

  async function updateDates(dates, status, successMessage) {
    const uniqueDates = [...new Set(dates)].filter((date) => date >= firstDayKey());
    if (!uniqueDates.length) {
      setMessage(status === 'open' ? 'All future weekends this month are already open.' : 'There are no open dates to clear this month.');
      return;
    }
    setSaving('bulk');
    setMessage('');
    try {
      await Promise.all(uniqueDates.map((date) => api('/api/owner/availability', { method: 'PUT', body: JSON.stringify({ date, status }) })));
      setDateMap((current) => ({ ...current, ...Object.fromEntries(uniqueDates.map((date) => [date, status])) }));
      setMessage(successMessage);
    } catch (error) {
      setMessage(error.message);
      await loadDates();
    } finally {
      setSaving('');
    }
  }

  async function updateRequestStatus(requestId, status) {
    setRequestSaving(requestId);
    setRequestsError('');
    try {
      await api(`/api/owner/requests/${requestId}`, { method: 'PUT', body: JSON.stringify({ status }) });
      setRequests((current) => current.map((item) => item.id === requestId ? { ...item, status } : item));
    } catch (error) {
      setRequestsError(error.message);
    } finally {
      setRequestSaving(null);
    }
  }

  const monthDateKeys = calendarDays.filter(Boolean).map((day) => dateKey(new Date(month.getFullYear(), month.getMonth(), day)));
  const openCount = monthDateKeys.filter((date) => dateMap[date] === 'open').length;
  const blockedCount = monthDateKeys.filter((date) => dateMap[date] === 'blocked').length;

  function changeMonth(delta) {
    setMonth((current) => new Date(current.getFullYear(), current.getMonth() + delta, 1));
  }

  return <main className="owner-page">
    <section className="owner-top"><div><span className="eyebrow">VENUE PORTAL</span><h1>Good morning, <em>{owner.venueName || 'venue partner'}.</em></h1><p>Your availability, at a glance. Mark the dates you can host.</p></div><div className="owner-top-actions"><button className="button button-outline" onClick={onBack}>View public listing <Mark kind="arrow" /></button><button className="text-button" onClick={onLogout}>Sign out</button></div></section>
    {sampleData && <div className="sample-banner"><span className="demo-dot" /> Preview mode · Dates you change are only saved for this running demo.</div>}
    <nav className="dashboard-nav" aria-label="Dashboard sections"><a href="#availability">Availability</a><a href="#venue-profile">Venue profile</a><a href="#booking-requests">Booking requests</a><span>{owner.venue?.city}{owner.venue?.region ? `, ${owner.venue.region}` : ''}</span></nav>
    <section className="calendar-panel" id="availability">
      <div className="calendar-panel-header"><div><span className="eyebrow">YOUR AVAILABILITY</span><h2>{monthFormat.format(month)}</h2></div><div className="calendar-header-tools"><button className="quick-action" disabled={Boolean(saving)} onClick={() => {
        const weekendDates = monthDateKeys.filter((date) => {
          const weekday = dateFromKey(date).getDay();
          return date >= firstDayKey() && (weekday === 0 || weekday === 6) && dateMap[date] !== 'open';
        });
        updateDates(weekendDates, 'open', `${weekendDates.length} weekend ${weekendDates.length === 1 ? 'date is' : 'dates are'} now open.`);
      }}>Open weekends</button><button className="quick-action" disabled={Boolean(saving) || openCount === 0} onClick={() => updateDates(monthDateKeys.filter((date) => dateMap[date] === 'open'), 'blocked', 'Open dates this month have been cleared.')}>Clear open dates</button><div className="month-controls"><button onClick={() => changeMonth(-1)} aria-label="Previous month">←</button><button onClick={() => changeMonth(1)} aria-label="Next month">→</button></div></div></div>
      <div className="calendar-legend"><span><i className="key-open" />Open for inquiries</span><span><i className="key-closed" />Not available</span><span className="calendar-hint">Click a future date to update it</span></div>
      <div className="calendar-summary"><div><strong>{openCount}</strong><span>Open dates</span></div><div><strong>{blockedCount}</strong><span>Unavailable</span></div><div><strong>{monthDateKeys.length - openCount - blockedCount}</strong><span>Not listed</span></div></div>
      <div className="owner-calendar"><div className="owner-weekdays">{['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((day) => <span key={day}>{day}</span>)}</div><div className="owner-days">{calendarDays.map((day, index) => {
        if (!day) return <span className="owner-day empty" key={`empty-${index}`} />;
        const date = dateKey(new Date(month.getFullYear(), month.getMonth(), day));
        const past = date < firstDayKey();
        const status = dateMap[date];
        return <button key={date} disabled={past || Boolean(saving)} className={`owner-day ${status === 'open' ? 'day-open' : status === 'blocked' ? 'day-blocked' : ''} ${past ? 'day-past' : ''}`} onClick={() => toggleDate(date)}>
          <span className="owner-day-number">{day}</span>{!past && <span className="day-status">{saving === date || saving === 'bulk' ? 'Saving…' : status === 'open' ? 'Open' : status === 'blocked' ? 'Unavailable' : 'Set availability'}</span>}
        </button>;
      })}</div></div>
      {loading && <div className="calendar-loading">Loading availability…</div>}
      {message && <div className="calendar-message" role="status">{message}</div>}
      <div className="calendar-bottom"><div><strong>How it works</strong><p>Open dates show up right away in search. Dates left unlisted stay hidden from couples browsing your venue.</p></div><div className="listing-preview"><span className="listing-check"><Mark /></span><span><strong>Your public listing</strong><small>Availability stays in sync</small></span><span className="listing-arrow">↗</span></div></div>
    </section>
    <OwnerProfileForm owner={owner} onOwnerUpdate={onOwnerUpdate} onBack={onBack} />
    <section className="requests-panel" id="booking-requests">
      <div className="requests-heading"><div><span className="eyebrow">THE PEOPLE REACHING OUT</span><h2>Booking requests</h2><p>Keep every date request in one place. Nothing is confirmed until you follow up.</p></div><label className="request-filter">Show<select value={requestStatus} onChange={(event) => setRequestStatus(event.target.value)}><option value="all">All requests</option><option value="new">New</option><option value="reviewing">Reviewing</option><option value="accepted">Accepted</option><option value="declined">Declined</option></select></label></div>
      {requestsError && <div className="error-panel"><span>{requestsError}</span><button className="text-button" onClick={loadRequests}>Try again</button></div>}
      {requestsLoading && <div className="requests-empty">Loading requests…</div>}
      {!requestsLoading && !requestsError && requests.length === 0 && <div className="requests-empty"><span className="empty-mark">✳</span><h3>No requests yet</h3><p>When someone asks about an open date, their details will show up here.</p></div>}
      {!requestsLoading && requests.length > 0 && <div className="request-list">{requests.map((request) => <article className="request-card" key={request.id}>
        <div className="request-card-date"><span>{shortDate.format(dateFromKey(request.eventDate))}</span><strong>{dateFromKey(request.eventDate).getFullYear()}</strong></div>
        <div className="request-card-content"><div className="request-card-title"><div><h3>{request.contactName}</h3><a href={`mailto:${encodeURIComponent(request.contactEmail)}`}>{request.contactEmail}</a></div><span className={`request-status status-${request.status}`}>{request.status}</span></div><div className="request-card-meta"><span>{request.eventType}</span><span>{request.guestCount} guests</span><span>Sent {request.createdAt ? new Date(request.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'recently'}</span></div>{request.notes && <p className="request-card-notes">“{request.notes}”</p>}</div>
        <label className="request-status-control">Update status<select value={request.status} disabled={requestSaving === request.id} onChange={(event) => updateRequestStatus(request.id, event.target.value)}><option value="new">New</option><option value="reviewing">Reviewing</option><option value="accepted">Accepted</option><option value="declined">Declined</option></select></label>
      </article>)}</div>}
    </section>
  </main>;
}

export default function App() {
  const [page, setPage] = useState('home');
  const [venues, setVenues] = useState([]);
  const [sampleData, setSampleData] = useState(false);
  const [search, setSearch] = useState({ city: '', date: '', guests: '' });
  const [filters, setFilters] = useState({ city: '', date: '', guests: '' });
  const [refinements, setRefinements] = useState({ venueType: '', price: '', sort: 'recommended' });
  const [savedVenueIds, setSavedVenueIds] = useState(readSavedVenues);
  const [savedOnly, setSavedOnly] = useState(false);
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
  useEffect(() => {
    try { window.localStorage.setItem('gather:saved-venues', JSON.stringify(savedVenueIds)); } catch {}
  }, [savedVenueIds]);

  const venueTypes = useMemo(() => [...new Set(venues.map((venue) => venue.venueType).filter(Boolean))].sort(), [venues]);
  const visibleVenues = useMemo(() => {
    const saved = new Set(savedVenueIds);
    const matches = venues.filter((venue) => {
      const price = Number(venue.startingPrice);
      const typeMatches = !refinements.venueType || venue.venueType === refinements.venueType;
      const priceMatches = !refinements.price
        || (refinements.price === 'under-2500' && price < 2500)
        || (refinements.price === '2500-4000' && price >= 2500 && price <= 4000)
        || (refinements.price === 'over-4000' && price > 4000);
      return typeMatches && priceMatches && (!savedOnly || saved.has(String(venue.id)));
    });
    if (refinements.sort === 'price-low') matches.sort((a, b) => Number(a.startingPrice) - Number(b.startingPrice));
    if (refinements.sort === 'price-high') matches.sort((a, b) => Number(b.startingPrice) - Number(a.startingPrice));
    if (refinements.sort === 'capacity') matches.sort((a, b) => Number(a.capacity) - Number(b.capacity));
    if (refinements.sort === 'availability') matches.sort((a, b) => b.availableDates.length - a.availableDates.length);
    return matches;
  }, [venues, refinements, savedOnly, savedVenueIds]);

  function searchNow() {
    setFilters({ city: search.city.trim(), date: search.date, guests: search.guests });
    document.getElementById('venues')?.scrollIntoView({ behavior: 'smooth' });
  }

  function resetFilters() {
    setSearch({ city: '', date: '', guests: '' });
    setFilters({ city: '', date: '', guests: '' });
    setRefinements({ venueType: '', price: '', sort: 'recommended' });
    setSavedOnly(false);
  }

  function toggleSavedVenue(venueId) {
    const key = String(venueId);
    setSavedVenueIds((current) => current.includes(key) ? current.filter((id) => id !== key) : [...current, key]);
  }

  async function login(email, password) {
    const result = await api('/api/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
    setOwner(result.owner);
    setPage('portal');
  }

  async function register(details) {
    const result = await api('/api/auth/register', { method: 'POST', body: JSON.stringify(details) });
    setOwner(result.owner);
    setPage('portal');
    loadVenues();
  }

  function updateOwner(updatedOwner) {
    setOwner(updatedOwner);
    loadVenues();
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
    <Header onPortal={() => setPage(owner ? 'portal' : 'register')} onBrowse={() => setPage('home')} page={page} owner={owner} />
    {(page === 'login' || page === 'register') && <AuthView sampleData={sampleData} onLogin={login} onRegister={register} initialMode={page === 'register' ? 'register' : 'login'} onModeChange={(mode) => setPage(mode)} onBack={() => setPage('home')} />}
    {page === 'portal' && owner && <OwnerCalendar owner={owner} sampleData={sampleData} onBack={() => { setPage('home'); loadVenues(); }} onLogout={logout} onOwnerUpdate={updateOwner} />}
    {page === 'portal' && !owner && <AuthView sampleData={sampleData} onLogin={login} onRegister={register} initialMode="login" onModeChange={(mode) => setPage(mode)} onBack={() => setPage('home')} />}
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
          <div className="section-heading"><div><span className="eyebrow">GOOD SPACES, OPEN DATES</span><h2>{filters.date ? <>Available on <em>{shortDate.format(dateFromKey(filters.date))}</em></> : savedOnly ? <>Your <em>saved places.</em></> : <>Find a place to <em>come together.</em></>}</h2><p>{filters.city || filters.guests ? 'A few lovely places that fit what you’re looking for.' : 'Browse spaces that keep their calendars up to date.'}</p></div><div className="section-controls"><button className="filter-button" onClick={resetFilters}>↻ <span>Clear filters</span></button><span className="results-count">{loading ? '…' : `${visibleVenues.length} ${visibleVenues.length === 1 ? 'space' : 'spaces'}`}</span></div></div>
          {sampleData && <div className="sample-ribbon"><span className="demo-dot" /> PREVIEW MODE <span>Sample venues and availability help you explore the experience.</span></div>}
          <div className="browse-filters" aria-label="Refine venue results">
            <label><span>Space type</span><select value={refinements.venueType} onChange={(event) => setRefinements({ ...refinements, venueType: event.target.value })}><option value="">Any style</option>{venueTypes.map((type) => <option key={type}>{type}</option>)}</select></label>
            <label><span>Budget</span><select value={refinements.price} onChange={(event) => setRefinements({ ...refinements, price: event.target.value })}><option value="">Any budget</option><option value="under-2500">Under $2,500</option><option value="2500-4000">$2,500–$4,000</option><option value="over-4000">Over $4,000</option></select></label>
            <label><span>Sort by</span><select value={refinements.sort} onChange={(event) => setRefinements({ ...refinements, sort: event.target.value })}><option value="recommended">Recommended</option><option value="availability">Most open dates</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option><option value="capacity">Guest capacity</option></select></label>
            <button type="button" className={`saved-toggle ${savedOnly ? 'is-active' : ''}`} aria-pressed={savedOnly} onClick={() => setSavedOnly((current) => !current)}><span>{savedOnly ? '♥' : '♡'}</span> Saved <b>{savedVenueIds.length}</b></button>
          </div>
          {error && <div className="error-panel"><span>We couldn’t load venue availability.</span><button className="text-button" onClick={loadVenues}>Try again</button></div>}
          {loading && <div className="venue-grid loading-grid">{[1, 2, 3, 4].map((item) => <div className="skeleton-card" key={item}><div /><span /><span /></div>)}</div>}
          {!loading && !error && visibleVenues.length > 0 && <div className="venue-grid">{visibleVenues.map((venue, index) => <VenueCard key={venue.id} venue={venue} onOpen={openVenue} index={index} isSaved={savedVenueIds.includes(String(venue.id))} onToggleSaved={toggleSavedVenue} />)}</div>}
          {!loading && !error && visibleVenues.length === 0 && <div className="empty-results"><span className="empty-mark">✳</span><h3>{savedOnly && savedVenueIds.length === 0 ? 'Your saved list starts here' : 'No venues match those details'}</h3><p>{savedOnly && savedVenueIds.length === 0 ? 'Tap the heart on a venue to keep it close while you plan.' : 'Try another date, a different style, or a wider budget.'}</p><button className="button button-outline" onClick={resetFilters}>See all venues</button></div>}
          {!loading && !error && visibleVenues.length > 0 && <div className="browse-more"><span>Still dreaming? There are more lovely places out there.</span><button onClick={resetFilters}>Clear filters <span>↗</span></button></div>}
        </section>
        <section className="how-section" id="how-it-works"><div className="how-copy"><span className="eyebrow">NO MORE MAYBE</span><h2>From “is it free?”<br />to <em>“it’s happening.”</em></h2><p>Every open date comes straight from the venue. Find the place, see the date, make the day yours.</p></div><div className="how-steps"><article><span>01</span><div><h3>Find your kind of place</h3><p>Search by city, guest count, and the date that matters.</p></div><i>⌕</i></article><article><span>02</span><div><h3>See what’s actually open</h3><p>Availability is updated by the people who know their calendar best.</p></div><i>▦</i></article><article><span>03</span><div><h3>Start planning the good part</h3><p>Reach out to the venue with a date already in mind.</p></div><i>↗</i></article></div></section>
        <section className="owner-cta"><div><span className="eyebrow">A NOTE TO VENUE OWNERS</span><h2>Your calendar is a <em>good first hello.</em></h2><p>Keep your dates current. Let the right people find their way to your door.</p></div><button className="button button-light" onClick={() => setPage(owner ? 'portal' : 'register')}>{owner ? 'Manage your availability' : 'Create your venue page'} <Mark kind="arrow" /></button><span className="cta-spark">✳</span></section>
      </main>
      <footer className="site-footer"><button className="wordmark" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}><span className="wordmark-icon"><i /><i /><i /><i /></span>gather<span className="wordmark-period">.</span></button><span>Made for the days worth gathering for.</span><span>© 2026 Gather</span></footer>
    </>}
    <VenueDialog venue={selectedVenue} selectedDate={selectedDate} onClose={() => setSelectedVenue(null)} />
  </div>;
}
