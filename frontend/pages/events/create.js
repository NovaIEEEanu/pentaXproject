import React, { useState } from 'react';
import { useRouter } from 'next/router';
import ProtectedRoute from '../../components/common/ProtectedRoute';
import Navbar from '../../components/layout/Navbar';
import Footer from '../../components/layout/Footer';
import EventForm from '../../components/events/EventForm';
import AlertMessage from '../../components/common/AlertMessage';
import api from '../../lib/api';

export default function CreateEvent(){
  const router = useRouter();
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  async function handleSubmit(data){
    try {
      setError(''); setSuccess('');
      const res = await api.post('/events', data);
      setSuccess('Event created! Awaiting admin approval.');
      setTimeout(()=>router.push('/organizer/dashboard'), 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create event');
    }
  }

  return (
    <ProtectedRoute allowedRoles={['organizer']}>
      <Navbar />
      <main className="container mt-4">
        <div className="row justify-content-center">
          <div className="col-lg-7">
            <h2 className="mb-4">Create New Event</h2>
            {error && <AlertMessage type="danger" message={error} />}
            {success && <AlertMessage type="success" message={success} />}
            <div className="card shadow-sm p-4">
              <EventForm onSubmit={handleSubmit} />
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </ProtectedRoute>
  )
}
