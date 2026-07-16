import React from 'react';
export default function PendingEventsTable({ events = [], onApprove, onReject }) {
  return (
    <div className="table-responsive">
      <table className="table table-hover align-middle">
        <thead><tr><th>Event</th><th>Organizer</th><th>Date</th><th>Actions</th></tr></thead>
        <tbody>
          {!events.length && <tr><td colSpan="4" className="text-center text-muted">No pending events</td></tr>}
          {events.map(event => <tr key={event._id}>
            <td>{event.title}</td><td>{event.organizerId?.name || 'Unknown'}</td>
            <td>{new Date(event.date).toLocaleDateString()}</td>
            <td><button className="btn btn-sm btn-success me-2" onClick={() => onApprove?.(event._id)}>Approve</button><button className="btn btn-sm btn-danger" onClick={() => onReject?.(event._id)}>Reject</button></td>
          </tr>)}
        </tbody>
      </table>
    </div>
  );
}
