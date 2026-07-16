import { useRouter } from 'next/router';
import { useState, useEffect } from 'react';
import api from '../../lib/api';
import EventDetails from '../../components/events/EventDetails';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Navbar from '../../components/layout/Navbar';
import Footer from '../../components/layout/Footer';

export default function EventPage() {
  const router = useRouter();
  const { id } = router.query;
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!id) return;

    const fetchEvent = async () => {
      try {
        setLoading(true);
        const res = await api.get(`/events/${id}`);
        setEvent(res.data.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load event');
      } finally {
        setLoading(false);
      }
    };

    fetchEvent();
  }, [id]);

  if (loading) return (
    <>
      <Navbar />
      <div className="container mt-5 pt-5">
        <LoadingSpinner />
      </div>
      <Footer />
    </>
  );

  if (error) return (
    <>
      <Navbar />
      <div className="container mt-5 pt-5">
        <div className="alert alert-danger">{error}</div>
      </div>
      <Footer />
    </>
  );

  return (
    <>
      <Navbar />
      <div className="container mt-5 pt-5">
        <button onClick={() => router.back()} className="btn btn-outline-primary mb-3">← Back</button>
        {event && <EventDetails event={event} />}
      </div>
      <Footer />
    </>
  );
}
