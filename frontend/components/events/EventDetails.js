import React, { useState, useContext } from 'react';
import api from '../../lib/api';
import AuthContext from '../../context/AuthContext';
import LoadingSpinner from '../common/LoadingSpinner';
import { useRouter } from 'next/router';

export default function EventDetails({ event: initial }){
	const { user } = useContext(AuthContext);
	const router = useRouter();
	const [event, setEvent] = useState(initial);
	const [loading, setLoading] = useState(false);
	const [registered, setRegistered] = useState(Boolean(initial.currentRegistration));
	const [registrationId, setRegistrationId] = useState(initial.currentRegistration?._id || null);
	const [registrationStatus, setRegistrationStatus] = useState(initial.currentRegistration?.status || null);
	const [error, setError] = useState('');

	async function handleRegister(){
		if (!user) { window.location.href = '/login'; return; }
		try {
			setError('');
			setLoading(true);
			const res = await api.post('/registrations', { eventId: event._id || event.id });
			setRegistered(true);
			setRegistrationId(res.data.data?._id);
			setRegistrationStatus(res.data.data?.status);
			if (res.data.data?.status === 'registered') setEvent(prev=>({ ...prev, registeredCount: (prev.registeredCount||0)+1 }));
			await router.push('/');
		} catch (err) {
			setError(err.response?.data?.message || 'Registration failed');
		} finally { setLoading(false); }
	}

	async function handleCancel(){
		if (!registrationId) return;
		try {
			setLoading(true);
			await api.patch(`/registrations/${registrationId}/cancel`);
			setRegistered(false);
			setRegistrationId(null);
			if (registrationStatus === 'registered') setEvent(prev=>({ ...prev, registeredCount: Math.max(0, (prev.registeredCount||1)-1) }));
			setRegistrationStatus(null);
			await router.push('/');
		} catch (err) {
			setError(err.response?.data?.message || 'Cancellation failed');
		} finally { setLoading(false); }
	}

	const isFull = (event.registeredCount || 0) >= (event.capacity || 0);
	const organizer = event.organizerId || {};

	return (
		<div className="card mb-3 shadow-sm">
			<div className="card-body">
				{error && <div className="alert alert-danger">{error}</div>}
				<div className="d-flex justify-content-between align-items-start mb-3">
					<div>
						<h3 className="card-title mb-1">{event.title}</h3>
						<p className="text-muted small mb-0">{event.category && <span className="badge bg-secondary me-2">{event.category}</span>}{event.location}</p>
					</div>
					<span className={`badge bg-${event.status === 'approved' ? 'success' : event.status === 'pending' ? 'warning' : 'danger'}`}>{event.status}</span>
				</div>
				<div className="mb-3">
					<strong className="d-block mb-2">📅 {new Date(event.date).toLocaleString()}</strong>
					<p className="card-text">{event.description}</p>
				</div>
				<div className="d-flex justify-content-between align-items-center">
					<div className="small">
						<span className="text-muted">{(event.registeredCount||0)} / {event.capacity} registered</span>
						{isFull && <span className="badge bg-danger ms-2">Full</span>}
					</div>
					<div>
						{registered && <><span className="badge bg-warning text-dark me-2">{registrationStatus}</span><button className="btn btn-outline-danger" onClick={handleCancel} disabled={loading}>Cancel Registration</button></>}
						{!registered && user?.role !== 'organizer' && user?.role !== 'admin' && <button className="btn btn-primary" onClick={handleRegister} disabled={loading || event.status !== 'approved'}>{loading ? 'Loading...' : isFull ? 'Join Waitlist' : 'Register'}</button>}
					</div>
				</div>
				<div className="organizer-profile mt-4"><span className="text-uppercase small text-primary fw-bold">Event organizer</span><h4 className="mt-2 mb-2">{organizer.name || 'Campus Organizer'}</h4><p>{organizer.bio || 'This organizer has not added a bio yet.'}</p>{organizer.experience && <p><strong>Experience:</strong> {organizer.experience}</p>}{organizer.interests?.length > 0 && <div>{organizer.interests.map(item => <span className="badge bg-light text-dark me-2" key={item}>{item}</span>)}</div>}</div>
			</div>
		</div>
	)
}
