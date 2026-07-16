import React, { useContext, useEffect, useState } from 'react';
import Link from 'next/link';
import EventCard from '../components/events/EventCard';
import EventFilterBar from '../components/events/EventFilterBar';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import AuthContext from '../context/AuthContext';
import PreferencesContext from '../context/PreferencesContext';
import api from '../lib/api';

export default function Home() {
  const { user } = useContext(AuthContext);
  const { language, t } = useContext(PreferencesContext);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function fetchEvents(filters = {}) {
    try {
      setLoading(true); setError('');
      const response = await api.get('/events', { params: { ...filters, scope: 'public' } });
      setEvents(response.data.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load events. Please try again.');
    } finally { setLoading(false); }
  }

  useEffect(() => { fetchEvents(); }, []);

  return <><Navbar /><main>
    <section className="landing-hero"><div className="container position-relative"><div className="row align-items-center g-5">
      <div className="col-lg-7"><h1>{user ? (language === 'ar' ? `مرحبًا بعودتك، ${user.name.split(' ')[0]}` : `Welcome back, ${user.name.split(' ')[0]}`) : t('Make every campus moment count.')}</h1><p className="hero-copy">{t('Discover workshops, career opportunities, sports, and social experiences happening across your university community.')}</p><div className="d-flex flex-wrap gap-3"><a href="#events" className="btn btn-light btn-lg px-4">{t('Explore Events')}</a>{!user && <Link href="/register"><a className="btn btn-outline-light btn-lg px-4">{t('Join Penta')}</a></Link>}{user?.role === 'organizer' && <Link href="/events/create"><a className="btn btn-outline-light btn-lg px-4">{t('Create an Event')}</a></Link>}{user?.role === 'student' && <Link href="/my-events"><a className="btn btn-outline-light btn-lg px-4">{t('My Registrations')}</a></Link>}{user?.role === 'admin' && <Link href="/admin/dashboard"><a className="btn btn-outline-light btn-lg px-4">{t('Admin Dashboard')}</a></Link>}</div>{!user && <p className="hero-note mb-0">{t('Free to browse. Sign in only when you are ready to register.')}</p>}</div>
      <div className="col-lg-5"><div className="hero-panel"><div className="hero-panel-header"><span>{t('What is happening?')}</span><span className="live-dot">{t('Live')}</span></div><div className="hero-stat"><strong>{events.length}</strong><span>{t('approved events available now')}</span></div><div className="row g-2 mt-2"><div className="col-6"><div className="mini-stat"><strong>5</strong><span>{t('Event categories')}</span></div></div><div className="col-6"><div className="mini-stat"><strong>1</strong><span>{t('Campus community')}</span></div></div></div></div></div>
    </div></div></section>

    <section className="section-space" id="about"><div className="container"><div className="section-heading text-center mx-auto"><span>{t('Built for campus life')}</span><h2>{t('Everything you need to stay connected')}</h2><p>{t('Penta brings students, organizers, and campus teams together in one simple events platform.')}</p></div><div className="row g-4 mt-2">{[['01','Discover','Find relevant events by category, date, or a quick search.'],['02','Connect','Register for experiences and keep all your plans in one place.'],['03','Create','Organizers can publish events and manage campus participation.']].map(item => <div className="col-md-4" key={item[0]}><div className="feature-card"><span>{item[0]}</span><h3>{t(item[1])}</h3><p>{t(item[2])}</p></div></div>)}</div></div></section>

    <section className="events-section section-space" id="events"><div className="container"><div className="d-md-flex justify-content-between align-items-end mb-4"><div className="section-heading mb-0"><span>{t('Upcoming opportunities')}</span><h2 className="mb-1">{t('Explore campus events')}</h2><p className="mb-0">{t('Open to everyone to browse. Registration requires a student account.')}</p></div><span className="event-count mt-3 mt-md-0">{events.length} {t('events')}</span></div><div className="filter-shell"><EventFilterBar onFilterChange={fetchEvents} /></div>{error && <div className="alert alert-danger">{error}</div>}{loading && <div className="text-center py-5"><div className="spinner-border text-primary" role="status" /></div>}<div className="row g-4">{events.length === 0 && !loading && <div className="col-12"><div className="empty-events"><h3>{t('No events available yet')}</h3><p>{t('New campus experiences will appear here once they are approved.')}</p></div></div>}{events.map(event => <div key={event._id || event.id} className="col-12 col-md-6 col-lg-4"><EventCard event={event} /></div>)}</div></div></section>

    <section className="container section-space pt-0"><div className="cta-banner"><div><span>Ready to take part?</span><h2>{user ? 'Your next campus experience starts here.' : 'Join your campus community today.'}</h2></div>{user ? <a href="#events" className="btn btn-light btn-lg">Browse Events</a> : <Link href="/register"><a className="btn btn-light btn-lg">Create Free Account</a></Link>}</div></section>
  </main><Footer /></>;
}
