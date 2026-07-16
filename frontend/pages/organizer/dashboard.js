import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import ProtectedRoute from '../../components/common/ProtectedRoute';
import Navbar from '../../components/layout/Navbar';
import Footer from '../../components/layout/Footer';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import api from '../../lib/api';

export default function OrganizerDashboard(){
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(()=>{ fetchEvents(); }, []);

  async function fetchEvents(){
    try {
      setLoading(true);
      const res = await api.get('/events', { params: { scope: 'mine' } });
      setEvents(res.data.data || []);
    } catch (err) {
      console.error(err);
    } finally { setLoading(false); }
  }

  async function deleteEvent(id){
    if (!confirm('Delete this event?')) return;
    try {
      await api.delete(`/events/${id}`);
      setEvents(prev=>prev.filter(e=>e._id !== id));
    } catch (err) {
      console.error(err);
    }
  }

  return (
    <ProtectedRoute allowedRoles={['organizer']}>
      <Navbar />
      <main className="container mt-4">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h2>My Events</h2>
          <Link href="/events/create"><a className="btn btn-primary">+ New Event</a></Link>
        </div>
        {loading && <LoadingSpinner />}
        {!loading && events.length === 0 && <p className="text-muted">No events yet.</p>}
        <div className="table-responsive">
          <table className="table table-hover">
            <thead className="table-light">
              <tr>
                <th>Title</th>
                <th>Date</th>
                <th>Status</th>
                <th>Registered</th>
                <th>Waitlist</th>
                <th>Admin review</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {events.map(ev=> (
                <tr key={ev._id}>
                  <td><strong>{ev.title}</strong></td>
                  <td>{new Date(ev.date).toLocaleDateString()}</td>
                  <td><span className={`badge bg-${ev.status === 'approved' ? 'success' : ev.status === 'rejected' ? 'danger' : 'warning'}`}>{ev.status}</span></td>
                  <td>{ev.registeredCount || 0} / {ev.capacity}</td>
                  <td>{ev.waitlistedCount || 0}</td>
                  <td style={{minWidth: 260}}>{ev.reviewNotes?.length ? <div className="event-review-notes">{ev.reviewNotes.slice().reverse().map(note=><div className="alert alert-warning py-2 px-3 mb-2" key={note._id}><strong>Admin note</strong><div>{note.note}</div><small>{new Date(note.createdAt).toLocaleString()}</small></div>)}</div> : <span className="text-muted">No review notes</span>}</td>
                  <td>
                    <Link href={`/events/${ev._id}`}><a className="btn btn-sm btn-info me-1">View</a></Link>
                    <button className="btn btn-sm btn-danger" onClick={()=>deleteEvent(ev._id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
      <Footer />
    </ProtectedRoute>
  )
}
