import React, { useEffect, useState } from 'react';
import ProtectedRoute from '../components/common/ProtectedRoute';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import LoadingSpinner from '../components/common/LoadingSpinner';
import api from '../lib/api';
import { useRouter } from 'next/router';

function OfferCountdown({ expiresAt }) {
  const [remaining,setRemaining]=useState('');
  useEffect(()=>{function update(){const ms=new Date(expiresAt)-new Date();if(ms<=0){setRemaining('Expired — refresh to update');return}const hours=Math.floor(ms/3600000);const minutes=Math.floor((ms%3600000)/60000);setRemaining(`${hours}h ${minutes}m remaining`)}update();const timer=setInterval(update,30000);return()=>clearInterval(timer)},[expiresAt]);
  return <strong className="text-danger">{remaining}</strong>;
}

export default function MyEvents(){
  const router = useRouter();
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error,setError]=useState('');

  useEffect(()=>{ fetchRegistrations(); }, []);

  async function fetchRegistrations(){
    try {
      setLoading(true);
      const res = await api.get('/registrations');
      setRegistrations(res.data.data || []);
    } catch (err) {
      console.error(err);
    } finally { setLoading(false); }
  }

  async function cancel(regId){
    try {
      await api.patch(`/registrations/${regId}/cancel`);
      setRegistrations(prev=>prev.filter(r=>r._id !== regId));
      await router.push('/');
    } catch (err) {
      console.error(err);
    }
  }
  async function confirmSeat(regId){try{setError('');await api.patch(`/registrations/${regId}/confirm`);await fetchRegistrations()}catch(err){setError(err.response?.data?.message||'Unable to confirm the seat')}}

  return (
    <ProtectedRoute allowedRoles={['student']}>
      <Navbar />
      <main className="container mt-4">
        <h2 className="mb-4">My Registrations</h2>
        {error&&<div className="alert alert-danger">{error}</div>}
        {loading && <LoadingSpinner />}
        {!loading && registrations.length === 0 && <p className="text-muted">No registrations yet.</p>}
        <div className="row g-3">
          {registrations.map(reg=> {
            const ev = reg.eventId || {};
            return (
              <div key={reg._id} className="col-12 col-md-6 col-lg-4">
                <div className="card h-100">
                  <div className="card-body">
                    <h5 className="card-title">{ev.title}</h5>
                    <p className="text-muted small">{ev.location} · {new Date(ev.date).toLocaleString()}</p>
                    <p>{ev.description}</p>
                    {reg.status === 'waitlisted' && <div className="alert alert-warning"><strong>You are #{reg.waitlistPosition} on the waitlist.</strong><div>Estimated chance of a seat: {reg.availabilityProbability}%</div><small>This estimate uses previous cancellation activity and is not guaranteed.</small></div>}
                    {reg.status === 'offered' && <div className="alert alert-success"><strong>A seat is available for you!</strong><div><OfferCountdown expiresAt={reg.offerExpiresAt}/></div><button className="btn btn-success btn-sm mt-2" onClick={()=>confirmSeat(reg._id)}>Confirm My Seat</button></div>}
                    {reg.status === 'expired' && <div className="alert alert-secondary">Your seat offer expired and moved to the next student.</div>}
                    <div className="d-flex justify-content-between">
                      <span className={`badge bg-${reg.status === 'waitlisted' ? 'warning' : reg.status === 'expired' ? 'secondary' : reg.status === 'offered' ? 'info' : 'success'}`}>{reg.status}</span>
                      <button className="btn btn-sm btn-outline-danger" onClick={()=>cancel(reg._id)}>Cancel</button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </main>
      <Footer />
    </ProtectedRoute>
  )
}
