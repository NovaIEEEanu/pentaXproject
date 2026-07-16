import React from 'react';
import Link from 'next/link';

export default function EventCard({ event }) {
  const date = new Date(event.date);
  const registered = event.registeredCount || 0;
  const remaining = event.capacity ? Math.max(0, event.capacity - registered) : '-';
  const category = event.category || 'other';
  return <div className="nx-ticket">
    <div className="nx-ticket-main">
      <div><span className={`nx-badge badge-${category}`}>{category}</span><h5 className="nx-ticket-title">{event.title}</h5><div className="nx-ticket-meta">{event.location}</div><p className="text-muted small text-truncate mt-2 mb-3">{event.description}</p></div>
      <div className="nx-ticket-footer"><span className="nx-seats">{remaining} seats left</span><Link href={`/events/${event._id || event.id}`}><a className="btn btn-sm btn-outline-pine">Details</a></Link></div>
    </div>
    <div className="nx-ticket-stub"><span className="month">{date.toLocaleDateString('en-US',{month:'short'})}</span><span className="day">{date.getDate()}</span><span className="time">{date.toLocaleTimeString('en-US',{hour:'2-digit',minute:'2-digit'})}</span></div>
  </div>;
}
