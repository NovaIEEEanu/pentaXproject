import React, { useContext, useEffect, useState } from 'react';
import AuthContext from '../context/AuthContext';
import ProtectedRoute from '../components/common/ProtectedRoute';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import AlertMessage from '../components/common/AlertMessage';
import api from '../lib/api';

export default function Profile() {
  const { user, updateProfile } = useContext(AuthContext);
  const [form, setForm] = useState({ name: '', email: '', universityId: '', bio: '', interests: '', experience: '' });
  const [application, setApplication] = useState(null);
  const [chatMessage, setChatMessage] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [passwords,setPasswords]=useState({currentPassword:'',newPassword:''});

  useEffect(() => {
    if (user) setForm({
      name: user.name || '', email: user.email || '', universityId: user.universityId || '', bio: user.bio || '',
      interests: (user.interests || []).join(', '), experience: user.experience || ''
    });
    if (user?.role === 'organizer') api.get('/organizer/application').then(response => setApplication(response.data.data)).catch(() => {});
  }, [user]);

  function change(event) {
    const { name, value } = event.target;
    setForm(current => ({ ...current, [name]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    setError(''); setMessage(''); setSaving(true);
    try {
      await updateProfile({
        name: form.name, email: form.email, universityId: form.universityId, bio: form.bio, experience: form.experience,
        interests: form.interests.split(',').map(item => item.trim()).filter(Boolean)
      });
      setMessage('Profile updated successfully.');
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to update profile.');
    } finally { setSaving(false); }
  }

  async function sendApplicationMessage(event) {
    event.preventDefault();
    if (!chatMessage.trim()) return;
    try { const response = await api.post('/organizer/application', { message: chatMessage }); setApplication(response.data.data); setChatMessage(''); }
    catch (err) { setError(err.response?.data?.message || 'Unable to send message.'); }
  }
  async function changePassword(event){event.preventDefault();setError('');try{await api.post('/auth/change-password',passwords);window.location.replace('/login')}catch(err){setError(err.response?.data?.message||'Unable to change password.')}}

  return (
    <ProtectedRoute allowedRoles={['student', 'organizer', 'admin']}>
      <Navbar />
      <main className="container mt-4 mb-5">
        <div className="row justify-content-center"><div className="col-lg-7">
          <div className="d-flex justify-content-between align-items-center mb-4">
            <div><h2 className="mb-1">My Profile</h2><p className="text-muted mb-0">Manage your personal information and interests.</p></div>
            <span className="badge bg-primary text-capitalize">{user?.role}</span>
          </div>
          {message && <AlertMessage type="success" message={message} />}
          {error && <AlertMessage type="danger" message={error} />}
          <form className="card shadow-sm p-4" onSubmit={submit}>
            <div className="mb-3"><label className="form-label">Full Name</label><input className="form-control" name="name" value={form.name} onChange={change} required /></div>
            <div className="mb-3"><label className="form-label">Email</label><input className="form-control" type="email" name="email" value={form.email} onChange={change} required /></div>
            {user?.role === 'student' && <div className="mb-3"><label className="form-label">University ID</label><input className="form-control" name="universityId" value={form.universityId} onChange={change} required /></div>}
            <div className="mb-3"><label className="form-label">About Me</label><textarea className="form-control" name="bio" value={form.bio} onChange={change} rows="4" maxLength="500" placeholder="Tell us a little about yourself" /></div>
            {user?.role === 'organizer' && <div className="mb-3"><label className="form-label">Experience and Qualifications</label><textarea className="form-control" name="experience" value={form.experience} onChange={change} rows="5" maxLength="1500" placeholder="Describe your event experience, skills, previous activities, or certifications" /></div>}
            <div className="mb-4"><label className="form-label">Interests</label><input className="form-control" name="interests" value={form.interests} onChange={change} placeholder="Technology, Sports, Career" /><div className="form-text">Separate interests with commas (up to 10).</div></div>
            <button className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save Changes'}</button>
          </form>
          <form className="card shadow-sm p-4 mt-4" onSubmit={changePassword}><h4>Security</h4><p className="text-muted">Changing your password signs out all active sessions.</p><div className="mb-3"><label className="form-label">Current password</label><input className="form-control" type="password" value={passwords.currentPassword} onChange={e=>setPasswords({...passwords,currentPassword:e.target.value})} required/></div><div className="mb-3"><label className="form-label">New password</label><input className="form-control" type="password" minLength="8" value={passwords.newPassword} onChange={e=>setPasswords({...passwords,newPassword:e.target.value})} required/></div><button className="btn btn-outline-primary">Change Password</button></form>
          {user?.role === 'organizer' && <div className="card shadow-sm p-4 mt-4"><div className="d-flex justify-content-between align-items-center"><h4>Organizer Application</h4><span className={`badge bg-${application?.organizerStatus === 'rejected' ? 'danger' : application?.organizerStatus === 'pending' ? 'warning' : 'success'}`}>{application?.organizerStatus || 'approved'}</span></div><p className="text-muted">Use this conversation to respond to admin feedback and improve your profile.</p><div className="application-chat mb-3">{(application?.applicationMessages || []).map(item => <div className={`chat-message ${item.senderRole}`} key={item._id}><strong>{item.senderRole === 'admin' ? 'Admin' : 'You'}</strong><p>{item.message}</p><small>{new Date(item.createdAt).toLocaleString()}</small></div>)}</div><form onSubmit={sendApplicationMessage}><textarea className="form-control mb-2" rows="3" value={chatMessage} onChange={event => setChatMessage(event.target.value)} placeholder="Reply to the admin or explain your profile improvements..."/><button className="btn btn-primary">Send Message</button></form></div>}
        </div></div>
      </main>
      <Footer />
    </ProtectedRoute>
  );
}
