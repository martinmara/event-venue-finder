import { useCallback, useEffect, useMemo, useState } from 'react';
import './events.css';

const words = {
  sq: {
    announcement: 'Shqipëria në një vend · evente, njerëz, kujtime', navEvents: 'Eventet', navSell: 'Shit biletën', admin: 'Admin',
    heroKicker: 'KALENDARI I EVENTEVE SHQIPTARE', heroLine1: 'Ku ka festë,', heroLine2: 'ka edhe', heroLine3: 'Mbarë.',
    heroText: 'Gjej koncerte, festa, ndeshje dhe përjetime kulturore në Shqipëri. Eventet publikohen vetëm nga administratorët.',
    search: 'Kërko event ose qytet…', categories: 'Të gjitha kategoritë', all: 'Të gjitha', music: 'Muzikë', culture: 'Kulturë', sports: 'Sport', family: 'Familje',
    browseEyebrow: 'TAKIME QË IA VLEN', upcoming: 'Eventet e radhës', browseText: 'Zgjidh eventin, shiko detajet dhe gjej biletën që të përshtatet.', result: 'evente', emptyTitle: 'Nuk gjetëm evente', emptyText: 'Provo një qytet tjetër ose hiq filtrat.', retry: 'Provo sërish',
    date: 'Data', time: 'Ora', place: 'Vendi', ticketsAvailable: 'njoftime biletash', ticketAvailable: 'njoftim bilete', details: 'Detajet dhe biletat', demo: 'SHEMBULL', publicOnly: 'Vetëm evente zyrtare', publicOnlyText: 'Eventet shtohen nga ekipi ynë. Biletat e rishitjes kontrollohen para publikimit.',
    eventNotFound: 'Ky event nuk është më i disponueshëm.', back: 'Kthehu te eventet', aboutEvent: 'Rreth eventit', resale: 'Bileta në rishitje', noTickets: 'Ende nuk ka bileta të listuara.', noTicketsText: 'Ke një biletë që nuk mund ta përdorësh? Mund ta listosh këtu.', listTicket: 'Listo biletën', sellerContact: 'Kontakto shitësin', seller: 'Shitësi', quantity: 'Copë', perTicket: 'për biletë', seat: 'Sektori / vendi', noSeat: 'Pa vend të caktuar',
    sellTitle: 'Shit biletën tënde', sellText: 'Plotëso të dhënat. Njoftimi kontrollohet nga ekipi para se të shfaqet publikisht.', event: 'Eventi', chooseEvent: 'Zgjidh eventin', name: 'Emri yt', email: 'Email', phone: 'Telefon (opsional)', ticketType: 'Lloji i biletës', section: 'Sektori / vendi (opsional)', ticketQuantity: 'Numri i biletave', price: 'Çmimi për biletë', currency: 'Monedha', lek: 'Lekë (ALL)', euro: 'Euro (EUR)', notes: 'Shënim për blerësin (opsional)', submitTicket: 'Dërgo për shqyrtim', submitting: 'Duke dërguar…', pendingSuccess: 'Njoftimi u dërgua. Do të shfaqet pasi të miratohet.', privacyNote: 'Mos dërgo të dhëna karte ose fjalëkalime. Pagesa dhe dorëzimi i biletës bëhen drejtpërdrejt mes palëve.',
    adminLoginTitle: 'Hyrja e administratorit', adminLoginText: 'Këtu menaxhohen eventet zyrtare dhe njoftimet e biletave.', password: 'Fjalëkalimi', signIn: 'Hyr', signingIn: 'Duke hyrë…', adminDashboard: 'Paneli i administratorit', adminWelcome: 'Shto evente dhe shqyrto biletat e rishitjes.', signOut: 'Dil',
    createEvent: 'Shto event', eventTitle: 'Titulli i eventit', eventDate: 'Data e eventit', startTime: 'Ora e fillimit', venueName: 'Vendi / salla', city: 'Qyteti', category: 'Kategoria', description: 'Përshkrimi', imageUrl: 'Lidhja e fotos (HTTPS)', publishNow: 'Publiko menjëherë', draft: 'Ruaj si draft', publish: 'Publiko eventin', creating: 'Duke ruajtur…', allEvents: 'Eventet', eventStatus: 'Statusi', published: 'Publikuar', cancelled: 'Anuluar',
    ticketReview: 'Shqyrto biletat', pending: 'Në pritje', active: 'Publikuar', rejected: 'Refuzuar', sold: 'Shitur', allTickets: 'Të gjitha', approve: 'Mirato', reject: 'Refuzo', markSold: 'Shëno si të shitur', noPending: 'Nuk ka njoftime për shqyrtim.', signInError: 'Nuk u bë hyrja.', saved: 'U ruajt me sukses.', adminConfig: 'Vendos ADMIN_EMAIL dhe ADMIN_PASSWORD në konfigurimin e hostingut.', festival: 'Festival', other: 'Tjetër',
    sellKicker: 'MBARË · TREGU I BILETAVE', footer: 'Nga Shqipëria, për njerëzit që duan të mblidhen.', terms: 'Eventet publikohen nga administratorët. Biletat e rishitjes nuk janë shitje zyrtare nga organizatori.',
  },
  en: {
    announcement: 'Albania in one place · events, people, memories', navEvents: 'Events', navSell: 'Sell a ticket', admin: 'Admin',
    heroKicker: 'THE ALBANIAN EVENT CALENDAR', heroLine1: 'Where there’s', heroLine2: 'a celebration,', heroLine3: 'there’s Mbarë.',
    heroText: 'Find concerts, festivals, matches, and cultural experiences across Albania. Official events are published by administrators only.',
    search: 'Search events or cities…', categories: 'All categories', all: 'All', music: 'Music', culture: 'Culture', sports: 'Sports', family: 'Family',
    browseEyebrow: 'WORTH GATHERING FOR', upcoming: 'Upcoming events', browseText: 'Choose an event, explore the details, and find a ticket that fits.', result: 'events', emptyTitle: 'No events found', emptyText: 'Try another city or clear the filters.', retry: 'Try again',
    date: 'Date', time: 'Time', place: 'Venue', ticketsAvailable: 'resale listings', ticketAvailable: 'resale listing', details: 'Event details & tickets', demo: 'SAMPLE', publicOnly: 'Official events only', publicOnlyText: 'Events are added by our team. Resale tickets are reviewed before they are published.',
    eventNotFound: 'This event is no longer available.', back: 'Back to events', aboutEvent: 'About the event', resale: 'Resale tickets', noTickets: 'No tickets are listed yet.', noTicketsText: 'Have a ticket you can’t use? You can list it here.', listTicket: 'List a ticket', sellerContact: 'Contact seller', seller: 'Seller', quantity: 'Qty', perTicket: 'per ticket', seat: 'Section / seat', noSeat: 'General admission',
    sellTitle: 'Sell your ticket', sellText: 'Add the details. Our team reviews listings before they appear publicly.', event: 'Event', chooseEvent: 'Choose an event', name: 'Your name', email: 'Email', phone: 'Phone (optional)', ticketType: 'Ticket type', section: 'Section / seat (optional)', ticketQuantity: 'Number of tickets', price: 'Price per ticket', currency: 'Currency', lek: 'Albanian lek (ALL)', euro: 'Euro (EUR)', notes: 'Note for the buyer (optional)', submitTicket: 'Submit for review', submitting: 'Submitting…', pendingSuccess: 'Your listing was submitted. It will appear after approval.', privacyNote: 'Never share card details or passwords. Payment and ticket transfer happen directly between the parties.',
    adminLoginTitle: 'Administrator sign in', adminLoginText: 'Manage official events and review ticket resale listings.', password: 'Password', signIn: 'Sign in', signingIn: 'Signing in…', adminDashboard: 'Administrator dashboard', adminWelcome: 'Add events and review ticket resale listings.', signOut: 'Sign out',
    createEvent: 'Add an event', eventTitle: 'Event title', eventDate: 'Event date', startTime: 'Start time', venueName: 'Venue', city: 'City', category: 'Category', description: 'Description', imageUrl: 'Image URL (HTTPS)', publishNow: 'Publish immediately', draft: 'Save as draft', publish: 'Publish event', creating: 'Saving…', allEvents: 'Events', eventStatus: 'Status', published: 'Published', cancelled: 'Cancelled',
    ticketReview: 'Review tickets', pending: 'Pending', active: 'Published', rejected: 'Rejected', sold: 'Sold', allTickets: 'All', approve: 'Approve', reject: 'Reject', markSold: 'Mark sold', noPending: 'No listings need review.', signInError: 'Could not sign in.', saved: 'Saved successfully.', adminConfig: 'Set ADMIN_EMAIL and ADMIN_PASSWORD in your hosting environment.', festival: 'Festival', other: 'Other',
    sellKicker: 'MBARE · TICKET MARKET', footer: 'From Albania, for people who love to gather.', terms: 'Events are published by administrators. Resale tickets are not official sales from the organizer.',
  },
};

const fallbackImage = 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=1400&q=85';

async function api(url, options = {}, lang = 'sq') {
  const response = await fetch(url, {
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json', 'Accept-Language': lang, ...(options.headers || {}) },
    ...options,
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || words[lang].signInError);
  return data;
}

function eventDate(key, lang, options = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) {
  return new Intl.DateTimeFormat(lang === 'sq' ? 'sq-AL' : 'en-GB', options).format(new Date(`${key}T12:00:00`));
}

function priceLabel(amount, currency, lang) {
  return new Intl.NumberFormat(lang === 'sq' ? 'sq-AL' : 'en-GB', {
    style: 'currency', currency: currency || 'ALL', maximumFractionDigits: currency === 'EUR' ? 2 : 0,
  }).format(Number(amount));
}

function eventTitle(event, lang) { return lang === 'en' && event.titleEn ? event.titleEn : event.title; }
function eventDescription(event, lang) { return lang === 'en' && event.descriptionEn ? event.descriptionEn : event.description; }
function categoryLabel(category, lang) {
  if (lang !== 'en') return category;
  return ({ 'Muzikë': 'Music', 'Kulturë': 'Culture', 'Sport': 'Sports', 'Familje': 'Family', 'Tjetër': 'Other' })[category] || category;
}

function Eagle({ className = '' }) {
  return <svg className={className} viewBox="0 0 100 84" role="img" aria-label="Shqiponja dykrenare">
    <path d="M49 25 39 17 11 5l14 16-20-4 29 23-17 4 18 5 6-9 7 3 2 18-11 15 13-4 7-18 7 18 13 4-11-15 2-18 7-3 6 9 18-5-17-4 29-23-20 4L89 5 61 17l-10 8-1-10 9-9-9 3-4 8-4-8-9-3 9 9z" />
    <path d="m34 35 9 4-4 5-9-3zm32 0-9 4 4 5 9-3zM47 35h6l-3 11z" />
  </svg>;
}

function Brand({ onClick }) {
  return <button className="brand" onClick={onClick} aria-label="Mbarë — faqja kryesore"><span className="brand-flag"><Eagle /></span><span>Mbarë<span className="brand-dot">.</span></span></button>;
}

function Header({ lang, setLang, page, onPage, t }) {
  return <>
    <div className="topline"><span className="topline-pattern" /><span>{t('announcement')}</span><span className="flag-chip">🇦🇱</span></div>
    <header className="event-header">
      <Brand onClick={() => onPage('home')} />
      <nav aria-label={t('navEvents')}><button className={page === 'home' ? 'selected' : ''} onClick={() => onPage('home')}>{t('navEvents')}</button><button onClick={() => onPage('sell')}>{t('navSell')}</button></nav>
      <div className="header-actions"><div className="language-toggle" aria-label="Choose language"><button className={lang === 'sq' ? 'active' : ''} onClick={() => setLang('sq')}>SQ</button><span>/</span><button className={lang === 'en' ? 'active' : ''} onClick={() => setLang('en')}>EN</button></div><button className="admin-link" onClick={() => onPage('admin')}>{t('admin')} <span>↗</span></button></div>
    </header>
  </>;
}

function EventCard({ event, lang, t, onOpen }) {
  const monthDay = eventDate(event.eventDate, lang, { day: '2-digit', month: 'short' }).replace('.', '').split(' ');
  return <article className="event-card">
    <button className="event-image" onClick={() => onOpen(event.slug)} aria-label={`${eventTitle(event, lang)} — ${t('details')}`}>
      <img src={event.imageUrl || fallbackImage} alt={eventTitle(event, lang)} loading="lazy" onError={(eventError) => { eventError.currentTarget.src = fallbackImage; }} />
      <span className="event-category">{categoryLabel(event.category, lang)}</span>
      {event.sampleData && <span className="sample-pill">{t('demo')}</span>}
    </button>
    <div className="event-card-content">
      <div className="event-date-stamp"><strong>{monthDay[0]}</strong><span>{monthDay[1]}</span></div>
      <div className="event-card-info"><div className="event-card-heading"><div><h3>{eventTitle(event, lang)}</h3><p>{event.city} <span>·</span> {event.venueName}</p></div><span className="event-ticket-count" title={`${event.ticketCount || 0} ${t('ticketsAvailable')}`}>♧ {event.ticketCount || 0}</span></div>
        <div className="event-card-bottom"><span>{event.startTime} <i>·</i> {categoryLabel(event.category, lang)}</span><button onClick={() => onOpen(event.slug)}>{t('details')} <b>↗</b></button></div>
      </div>
    </div>
  </article>;
}

function EventList({ events, loading, error, query, setQuery, category, setCategory, lang, t, onOpen, sampleData, onRetry }) {
  const visible = useMemo(() => events.filter((event) => {
    const needle = query.trim().toLocaleLowerCase(lang === 'sq' ? 'sq-AL' : 'en-GB');
    const matchesQuery = !needle || `${eventTitle(event, lang)} ${event.title} ${event.city} ${event.venueName} ${categoryLabel(event.category, lang)}`.toLocaleLowerCase(lang === 'sq' ? 'sq-AL' : 'en-GB').includes(needle);
    return matchesQuery && (!category || event.category.toLocaleLowerCase() === category.toLocaleLowerCase());
  }), [events, query, category, lang]);
  const categories = useMemo(() => [...new Set(events.map((event) => event.category))].sort(), [events]);
  return <main>
    <section className="event-hero">
      <div className="hero-motif motif-top" /><div className="hero-motif motif-bottom" />
      <div className="hero-copy"><span className="eyebrow-red"><span />{t('heroKicker')}</span><h1>{t('heroLine1')}<br />{t('heroLine2')}<br /><em>{t('heroLine3')}</em></h1><p>{t('heroText')}</p>
        <a className="hero-scroll" href="#events"><span className="scroll-mark">↓</span>{t('navEvents')}</a>
      </div>
      <div className="hero-art" aria-hidden="true"><div className="flag-card"><Eagle /><span>SHQIPËRIA</span></div><div className="hero-art-caption"><strong>28°</strong><span>40′ 00″ N<br />19° 49′ 00″ E</span></div><div className="hero-art-ring ring-a" /><div className="hero-art-ring ring-b" /><span className="hero-star">✳</span></div>
      <div className="hero-controls"><label className="event-search"><span>⌕</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t('search')} aria-label={t('search')} /></label><label className="category-filter"><span>{t('categories')}</span><select value={category} onChange={(event) => setCategory(event.target.value)}><option value="">{t('all')}</option>{categories.map((item) => <option key={item} value={item}>{categoryLabel(item, lang)}</option>)}</select></label><a href="#events" className="scroll-button">{t('browseEyebrow')} ↓</a></div>
    </section>
    <div className="motif-divider" aria-hidden="true"><span>✦</span><span>✦</span><span>✦</span><span>✦</span><span>✦</span><span>✦</span><span>✦</span><span>✦</span><span>✦</span><span>✦</span><span>✦</span></div>
    <section className="events-section" id="events">
      <div className="section-top"><div><span className="section-kicker">{t('browseEyebrow')}</span><h2>{t('upcoming')}<span>.</span></h2><p>{t('browseText')}</p></div><span className="event-total">{loading ? '—' : visible.length} <small>{t('result')}</small></span></div>
      {sampleData && <div className="sample-notice"><span>i</span><p>{t('publicOnlyText')}</p><span className="sample-label">{t('demo')}</span></div>}
      {error && <div className="state-panel"><h3>{t('emptyTitle')}</h3><p>{error}</p><button className="button-red" onClick={onRetry}>{t('retry')}</button></div>}
      {loading && <div className="event-grid">{[0, 1, 2].map((item) => <div className="event-skeleton" key={item}><span /><i /><i /></div>)}</div>}
      {!loading && !error && visible.length > 0 && <div className="event-grid">{visible.map((event) => <EventCard key={event.id} event={event} lang={lang} t={t} onOpen={onOpen} />)}</div>}
      {!loading && !error && visible.length === 0 && <div className="state-panel"><h3>{t('emptyTitle')}</h3><p>{t('emptyText')}</p></div>}
      <div className="public-note"><div className="note-eagle"><Eagle /></div><div><strong>{t('publicOnly')}</strong><p>{t('publicOnlyText')}</p></div><span>🇦🇱</span></div>
    </section>
  </main>;
}

function EventDetail({ slug, lang, t, onBack, onSell }) {
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const load = useCallback(async () => {
    setLoading(true); setError('');
    try { const result = await api(`/api/events/${encodeURIComponent(slug)}`, {}, lang); setEvent(result.event); }
    catch (loadError) { setError(loadError.message); setEvent(null); }
    finally { setLoading(false); }
  }, [slug, lang]);
  useEffect(() => { load(); }, [load]);
  if (loading) return <main className="detail-shell"><div className="state-panel"><p>…</p></div></main>;
  if (error || !event) return <main className="detail-shell"><button className="back-button" onClick={onBack}>← {t('back')}</button><div className="state-panel"><h2>{t('eventNotFound')}</h2><p>{error}</p></div></main>;
  return <main className="detail-shell">
    <button className="back-button" onClick={onBack}>← {t('back')}</button>
    <article className="event-detail-card"><div className="detail-cover"><img src={event.imageUrl || fallbackImage} alt={eventTitle(event, lang)} onError={(imageError) => { imageError.currentTarget.src = fallbackImage; }} /><span>{categoryLabel(event.category, lang)}</span></div>
      <div className="detail-main"><div className="detail-heading"><div><span className="section-kicker">{event.city} · {event.venueName}</span><h1>{eventTitle(event, lang)}</h1></div>{event.sampleData && <span className="sample-pill sample-pill-dark">{t('demo')}</span>}</div>
        <div className="event-facts"><div><span>▦</span><small>{t('date')}</small><strong>{eventDate(event.eventDate, lang)}</strong></div><div><span>◷</span><small>{t('time')}</small><strong>{event.startTime}</strong></div><div><span>⌖</span><small>{t('place')}</small><strong>{event.venueName}, {event.city}</strong></div></div>
        <div className="detail-description"><h2>{t('aboutEvent')}</h2><p>{eventDescription(event, lang)}</p></div>
        <div className="resale-heading"><div><span className="section-kicker">{t('ticketsAvailable')}</span><h2>{t('resale')}</h2></div><button className="button-red" onClick={() => onSell(event.slug)}>＋ {t('listTicket')}</button></div>
        {event.ticketListings.length === 0 && <div className="empty-tickets"><span>✳</span><strong>{t('noTickets')}</strong><p>{t('noTicketsText')}</p><button className="text-link" onClick={() => onSell(event.slug)}>{t('listTicket')} ↗</button></div>}
        {event.ticketListings.length > 0 && <div className="ticket-list">{event.ticketListings.map((ticket) => <article className="ticket-card" key={ticket.id}>
          <div className="ticket-card-type"><span>♧</span><div><strong>{ticket.ticketType}</strong><small>{ticket.section || t('noSeat')}</small></div></div>
          <div className="ticket-card-count"><strong>{ticket.quantity}</strong><span>{t('quantity')}</span></div>
          <div className="ticket-card-price"><strong>{priceLabel(ticket.price, ticket.currency, lang)}</strong><span>{t('perTicket')}</span></div>
          <div className="ticket-seller"><span>{t('seller')}: {ticket.sellerName}</span><a href={`mailto:${encodeURIComponent(ticket.sellerEmail)}?subject=${encodeURIComponent(eventTitle(event, lang))}`}>{t('sellerContact')} ↗</a>{ticket.sellerPhone && <a href={`tel:${encodeURIComponent(ticket.sellerPhone)}`}>{ticket.sellerPhone}</a>}</div>
          {ticket.notes && <p className="ticket-note">{ticket.notes}</p>}
          {ticket.sampleData && <span className="sample-pill sample-pill-dark">{t('demo')}</span>}
        </article>)}</div>}
        <p className="transfer-note">{t('privacyNote')}</p>
      </div>
    </article>
  </main>;
}

function TicketForm({ lang, t, selectedSlug, events, onDone, onBack }) {
  const [details, setDetails] = useState({ eventSlug: selectedSlug || '', sellerName: '', sellerEmail: '', sellerPhone: '', ticketType: '', section: '', quantity: '1', price: '', currency: 'ALL', notes: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const selectedEvent = events.find((event) => event.slug === details.eventSlug);
  async function submit(event) {
    event.preventDefault(); setBusy(true); setError(''); setSuccess('');
    try {
      const result = await api(`/api/events/${encodeURIComponent(details.eventSlug)}/tickets`, { method: 'POST', body: JSON.stringify({ ...details, quantity: Number(details.quantity), price: Number(details.price) }) }, lang);
      setSuccess(result.message || t('pendingSuccess'));
      setDetails({ ...details, sellerName: '', sellerEmail: '', sellerPhone: '', ticketType: '', section: '', quantity: '1', price: '', notes: '' });
      onDone();
    } catch (submitError) { setError(submitError.message); }
    finally { setBusy(false); }
  }
  if (events.length === 0) return <main className="sell-shell"><button className="back-button" onClick={onBack}>← {t('back')}</button><div className="state-panel"><h2>{t('emptyTitle')}</h2><p>{t('emptyText')}</p></div></main>;
  return <main className="sell-shell"><button className="back-button" onClick={onBack}>← {t('back')}</button><div className="sell-layout">
    <aside className="sell-aside"><span className="section-kicker">{t('sellKicker')}</span><h1>{t('sellTitle')}<span>.</span></h1><p>{t('sellText')}</p><div className="sell-rule"><Eagle /><span>🇦🇱</span></div><p className="sell-aside-small">{t('privacyNote')}</p></aside>
    <form className="sell-form" onSubmit={submit}>
      <label className="field-label">{t('event')}<select value={details.eventSlug} onChange={(event) => setDetails({ ...details, eventSlug: event.target.value })} required><option value="">{t('chooseEvent')}</option>{events.map((item) => <option key={item.id} value={item.slug}>{eventTitle(item, lang)} · {item.city}</option>)}</select></label>
      {selectedEvent && <div className="selected-event-chip"><img src={selectedEvent.imageUrl || fallbackImage} alt="" /><span><strong>{eventTitle(selectedEvent, lang)}</strong><small>{eventDate(selectedEvent.eventDate, lang, { day: 'numeric', month: 'short', year: 'numeric' })} · {selectedEvent.city}</small></span></div>}
      <div className="form-two"><label className="field-label">{t('name')}<input value={details.sellerName} onChange={(event) => setDetails({ ...details, sellerName: event.target.value })} required minLength="2" maxLength="120" autoComplete="name" /></label><label className="field-label">{t('email')}<input type="email" value={details.sellerEmail} onChange={(event) => setDetails({ ...details, sellerEmail: event.target.value })} required maxLength="190" autoComplete="email" /></label></div>
      <div className="form-two"><label className="field-label">{t('phone')}<input type="tel" value={details.sellerPhone} onChange={(event) => setDetails({ ...details, sellerPhone: event.target.value })} maxLength="40" autoComplete="tel" /></label><label className="field-label">{t('ticketType')}<input value={details.ticketType} onChange={(event) => setDetails({ ...details, ticketType: event.target.value })} required minLength="2" maxLength="80" placeholder={lang === 'sq' ? 'p.sh. VIP, standard' : 'e.g. VIP, standard'} /></label></div>
      <div className="form-two"><label className="field-label">{t('section')}<input value={details.section} onChange={(event) => setDetails({ ...details, section: event.target.value })} maxLength="100" /></label><label className="field-label">{t('ticketQuantity')}<input type="number" min="1" max="20" value={details.quantity} onChange={(event) => setDetails({ ...details, quantity: event.target.value })} required /></label></div>
      <div className="form-two"><label className="field-label">{t('price')}<input type="number" min="0.01" max="10000000" step="0.01" value={details.price} onChange={(event) => setDetails({ ...details, price: event.target.value })} required /></label><label className="field-label">{t('currency')}<select value={details.currency} onChange={(event) => setDetails({ ...details, currency: event.target.value })}><option value="ALL">{t('lek')}</option><option value="EUR">{t('euro')}</option></select></label></div>
      <label className="field-label">{t('notes')}<textarea rows="3" maxLength="1000" value={details.notes} onChange={(event) => setDetails({ ...details, notes: event.target.value })} /></label>
      {error && <p className="form-alert" role="alert">{error}</p>}{success && <p className="success-alert" role="status">✓ {success}</p>}
      <button className="button-red submit-ticket" disabled={busy || !details.eventSlug}>{busy ? t('submitting') : t('submitTicket')} <span>↗</span></button>
      <p className="form-footnote">{t('privacyNote')}</p>
    </form>
  </div></main>;
}

function AdminPage({ lang, t, onHome, onEventsRefresh }) {
  const [admin, setAdmin] = useState(null);
  const [checking, setChecking] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function checkSession() {
    setChecking(true);
    try { const result = await api('/api/admin/session', {}, lang); setAdmin(result.admin); }
    catch { setAdmin(null); }
    finally { setChecking(false); }
  }
  useEffect(() => { checkSession(); }, [lang]);
  async function login(event) {
    event.preventDefault(); setBusy(true); setError('');
    try { const result = await api('/api/admin/login', { method: 'POST', body: JSON.stringify({ email, password }) }, lang); setAdmin(result.admin); }
    catch (loginError) { setError(loginError.message); }
    finally { setBusy(false); }
  }
  async function logout() {
    await api('/api/admin/logout', { method: 'POST', body: '{}' }, lang).catch(() => {});
    setAdmin(null); setPassword(''); onEventsRefresh();
  }
  if (checking) return <main className="admin-shell"><div className="state-panel">…</div></main>;
  if (!admin) return <main className="admin-shell"><button className="back-button" onClick={onHome}>← {t('back')}</button><div className="admin-login-card"><div className="admin-emblem"><Eagle /></div><span className="section-kicker">MBARË · ADMIN</span><h1>{t('adminLoginTitle')}</h1><p>{t('adminLoginText')}</p><form onSubmit={login}><label className="field-label">{t('email')}<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required autoComplete="username" /></label><label className="field-label">{t('password')}<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} required autoComplete="current-password" /></label>{error && <p className="form-alert" role="alert">{error}</p>}<button className="button-red" disabled={busy}>{busy ? t('signingIn') : t('signIn')} ↗</button></form></div></main>;
  return <AdminDashboard admin={admin} lang={lang} t={t} onHome={onHome} onLogout={logout} onEventsRefresh={onEventsRefresh} />;
}

function AdminDashboard({ admin, lang, t, onHome, onLogout, onEventsRefresh }) {
  const [events, setEvents] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [ticketFilter, setTicketFilter] = useState('pending');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [form, setForm] = useState({ title: '', titleEn: '', eventDate: '', startTime: '20:00', venueName: '', city: '', category: 'Muzikë', description: '', descriptionEn: '', imageUrl: '', status: 'published' });
  const load = useCallback(async () => {
    try {
      const [eventResult, ticketResult] = await Promise.all([api('/api/admin/events', {}, lang), api(`/api/admin/tickets?status=${ticketFilter}`, {}, lang)]);
      setEvents(eventResult.events); setTickets(ticketResult.tickets); setError('');
    } catch (loadError) { setError(loadError.message); }
  }, [lang, ticketFilter]);
  useEffect(() => { load(); }, [load]);
  async function createEvent(event) {
    event.preventDefault(); setBusy(true); setError(''); setNotice('');
    try {
      await api('/api/admin/events', { method: 'POST', body: JSON.stringify({ ...form, imageUrl: form.imageUrl || fallbackImage }) }, lang);
      setForm({ title: '', titleEn: '', eventDate: '', startTime: '20:00', venueName: '', city: '', category: 'Muzikë', description: '', descriptionEn: '', imageUrl: '', status: 'published' });
      setNotice(t('saved')); await load(); onEventsRefresh();
    } catch (createError) { setError(createError.message); }
    finally { setBusy(false); }
  }
  async function changeEventStatus(id, status) {
    try { await api(`/api/admin/events/${id}`, { method: 'PUT', body: JSON.stringify({ status }) }, lang); await load(); onEventsRefresh(); }
    catch (changeError) { setError(changeError.message); }
  }
  async function changeTicketStatus(id, status) {
    try { await api(`/api/admin/tickets/${id}`, { method: 'PUT', body: JSON.stringify({ status }) }, lang); await load(); onEventsRefresh(); }
    catch (changeError) { setError(changeError.message); }
  }
  return <main className="admin-dashboard">
    <div className="admin-dashboard-head"><div><span className="section-kicker">MBARË · {t('admin')}</span><h1>{t('adminDashboard')}<span>.</span></h1><p>{t('adminWelcome')} <small>{admin.email}</small></p></div><div><button className="outline-button" onClick={onHome}>← {t('navEvents')}</button><button className="text-link" onClick={onLogout}>{t('signOut')}</button></div></div>
    {error && <p className="form-alert" role="alert">{error}</p>}
    <div className="admin-columns">
      <section className="admin-panel create-panel"><span className="section-kicker">01 · {t('admin')}</span><h2>{t('createEvent')}</h2><form onSubmit={createEvent}>
        <label className="field-label">{t('eventTitle')}<input value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} required minLength="3" maxLength="180" /></label>
        <label className="field-label">{lang === 'sq' ? 'Titulli në anglisht (opsional)' : 'English title (optional)'}<input value={form.titleEn} onChange={(event) => setForm({ ...form, titleEn: event.target.value })} maxLength="180" /></label>
        <div className="form-two"><label className="field-label">{t('eventDate')}<input type="date" min={new Date().toISOString().slice(0, 10)} value={form.eventDate} onChange={(event) => setForm({ ...form, eventDate: event.target.value })} required /></label><label className="field-label">{t('startTime')}<input type="time" value={form.startTime} onChange={(event) => setForm({ ...form, startTime: event.target.value })} required /></label></div>
        <div className="form-two"><label className="field-label">{t('venueName')}<input value={form.venueName} onChange={(event) => setForm({ ...form, venueName: event.target.value })} required maxLength="180" /></label><label className="field-label">{t('city')}<input value={form.city} onChange={(event) => setForm({ ...form, city: event.target.value })} required maxLength="120" /></label></div>
        <div className="form-two"><label className="field-label">{t('category')}<select value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}><option value="Muzikë">{t('music')}</option><option value="Kulturë">{t('culture')}</option><option value="Sport">{t('sports')}</option><option value="Familje">{t('family')}</option><option value="Festival">{t('festival')}</option><option value="Tjetër">{t('other')}</option></select></label><label className="field-label">{t('eventStatus')}<select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}><option value="published">{t('publishNow')}</option><option value="draft">{t('draft')}</option></select></label></div>
        <label className="field-label">{t('description')}<textarea rows="4" maxLength="5000" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} required minLength="20" /></label>
        <label className="field-label">{lang === 'sq' ? 'Përshkrimi në anglisht (opsional)' : 'English description (optional)'}<textarea rows="3" maxLength="5000" value={form.descriptionEn} onChange={(event) => setForm({ ...form, descriptionEn: event.target.value })} /></label>
        <label className="field-label">{t('imageUrl')}<input type="url" value={form.imageUrl} onChange={(event) => setForm({ ...form, imageUrl: event.target.value })} placeholder="https://…" /></label>
        {notice && <p className="success-alert" role="status">✓ {notice}</p>}<button className="button-red" disabled={busy}>{busy ? t('creating') : form.status === 'draft' ? t('draft') : t('publish')} ↗</button>
      </form></section>
      <section className="admin-panel"><span className="section-kicker">02 · {t('admin')}</span><h2>{t('allEvents')}</h2><div className="admin-event-list">{events.map((event) => <article className="admin-event-row" key={event.id}><img src={event.imageUrl || fallbackImage} alt="" /><div><strong>{eventTitle(event, lang)}</strong><span>{eventDate(event.eventDate, lang, { day: 'numeric', month: 'short', year: 'numeric' })} · {event.city}</span></div><select aria-label={t('eventStatus')} value={event.status} onChange={(change) => changeEventStatus(event.id, change.target.value)}><option value="published">{t('published')}</option><option value="draft">{t('draft')}</option><option value="cancelled">{t('cancelled')}</option></select></article>)}</div>
        <div className="review-heading"><div><span className="section-kicker">03 · {t('ticketReview')}</span><h2>{t('ticketReview')}</h2></div><select value={ticketFilter} onChange={(event) => setTicketFilter(event.target.value)}><option value="pending">{t('pending')}</option><option value="active">{t('active')}</option><option value="rejected">{t('rejected')}</option><option value="sold">{t('sold')}</option><option value="all">{t('allTickets')}</option></select></div>
        {tickets.length === 0 && <p className="empty-admin">{t('noPending')}</p>}
        <div className="admin-ticket-list">{tickets.map((ticket) => <article className="admin-ticket-row" key={ticket.id}><div><strong>{ticket.eventTitle} · {ticket.ticketType}</strong><span>{ticket.sellerName} · {ticket.quantity} × {priceLabel(ticket.price, ticket.currency, lang)}</span><a href={`mailto:${encodeURIComponent(ticket.sellerEmail)}`}>{ticket.sellerEmail}</a></div><div className="admin-ticket-actions">{ticket.status !== 'active' && <button onClick={() => changeTicketStatus(ticket.id, 'active')}>{t('approve')}</button>}{ticket.status !== 'rejected' && <button onClick={() => changeTicketStatus(ticket.id, 'rejected')}>{t('reject')}</button>}{ticket.status === 'active' && <button onClick={() => changeTicketStatus(ticket.id, 'sold')}>{t('markSold')}</button>}</div></article>)}</div>
      </section>
    </div>
  </main>;
}

export default function EventApp() {
  const [lang, setLang] = useState(() => window.localStorage.getItem('mbarë:language') || 'sq');
  const [page, setPage] = useState('home');
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sampleData, setSampleData] = useState(false);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [selectedSlug, setSelectedSlug] = useState('');
  const [ticketSlug, setTicketSlug] = useState('');
  const t = (key) => words[lang]?.[key] || words.sq[key] || key;
  const loadEvents = useCallback(async () => {
    setLoading(true); setError('');
    try { const result = await api('/api/events', {}, lang); setEvents(result.events); setSampleData(result.sampleData); }
    catch (loadError) { setError(loadError.message); setEvents([]); }
    finally { setLoading(false); }
  }, [lang]);
  useEffect(() => {
    window.localStorage.setItem('mbarë:language', lang);
    document.documentElement.lang = lang;
    document.title = lang === 'sq' ? 'Mbarë — evente dhe bileta në Shqipëri' : 'Mbare — Events and tickets in Albania';
  }, [lang]);
  useEffect(() => { loadEvents(); }, [loadEvents]);
  function navigate(nextPage) { setPage(nextPage); if (nextPage !== 'event') setSelectedSlug(''); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  function openEvent(slug) { setSelectedSlug(slug); setPage('event'); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  function openSell(slug = '') { setTicketSlug(slug); setPage('sell'); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  return <div className="mbarë-app">
    <Header lang={lang} setLang={setLang} page={page} onPage={navigate} t={t} />
    {page === 'home' && <EventList events={events} loading={loading} error={error} query={query} setQuery={setQuery} category={category} setCategory={setCategory} lang={lang} t={t} onOpen={openEvent} sampleData={sampleData} onRetry={loadEvents} />}
    {page === 'event' && <EventDetail key={`${selectedSlug}-${lang}`} slug={selectedSlug} lang={lang} t={t} onBack={() => navigate('home')} onSell={openSell} />}
    {page === 'sell' && <TicketForm lang={lang} t={t} selectedSlug={ticketSlug} events={events} onDone={loadEvents} onBack={() => navigate(ticketSlug ? 'event' : 'home')} />}
    {page === 'admin' && <AdminPage key={lang} lang={lang} t={t} onHome={() => navigate('home')} onEventsRefresh={loadEvents} />}
    <footer className="event-footer"><Brand onClick={() => navigate('home')} /><div><span>{t('footer')}</span><small>{t('terms')}</small></div><span>© {new Date().getFullYear()} Mbarë</span></footer>
  </div>;
}
