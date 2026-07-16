import React, { useContext, useEffect, useState } from 'react';
import ProtectedRoute from '../../components/common/ProtectedRoute';
import Navbar from '../../components/layout/Navbar';
import Footer from '../../components/layout/Footer';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import api from '../../lib/api';
import UsersTable from '../../components/admin/UsersTable';
import AuthContext from '../../context/AuthContext';
import AnalyticsDashboard from '../../components/admin/AnalyticsDashboard';

export default function AdminDashboard(){
  const { user: currentUser } = useContext(AuthContext);
  const [tab, setTab] = useState('events');
  const [pending, setPending] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [changingUserId, setChangingUserId] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [reviewNote, setReviewNote] = useState('');
  const [eventNotes, setEventNotes] = useState({});
  const [analytics, setAnalytics] = useState(null);
  const [auditLogs,setAuditLogs]=useState([]);

  useEffect(()=>{ fetch(); }, []);

  async function fetch(){
    try {
      setLoading(true);
      const [evRes, usRes, analyticsRes, auditRes] = await Promise.all([
        api.get('/admin/events'),
        api.get('/admin/users'),
        api.get('/admin/analytics'),api.get('/admin/audit-logs')
      ]);
      setPending(evRes.data.data?.filter(e=>e.status === 'pending') || []);
      setUsers(usRes.data.data || []);
      setAnalytics(analyticsRes.data.data || null);
      setAuditLogs(auditRes.data.data||[]);
    } catch (err) {
      console.error(err);
    } finally { setLoading(false); }
  }

  async function reviewEvent(id, action){
    const note = String(eventNotes[id] || '').trim();
    if ((action === 'reject' || action === 'note') && !note) {
      setError('Please write a clear review note before sending or rejecting.');
      return;
    }
    try {
      setError(''); setMessage('');
      const response = await api.patch(`/events/${id}/approve`, { action, note });
      if (action === 'approve' || action === 'reject') setPending(prev=>prev.filter(e=>e._id !== id));
      else setPending(prev=>prev.map(event => event._id === id ? response.data.data : event));
      setEventNotes(current => ({ ...current, [id]: '' }));
      setMessage(action === 'note' ? 'Review note sent to the organizer.' : `Event ${action === 'approve' ? 'approved' : 'rejected'} successfully.`);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to review this event.');
    }
  }

  async function changeRole(userId, role) {
    setMessage(''); setError(''); setChangingUserId(userId);
    try {
      const response = await api.patch('/admin/users', { userId, role });
      setUsers(current => current.map(item => item._id === userId ? response.data.data : item));
      setMessage('User role updated successfully. The new permissions are active immediately.');
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to update user role.');
    } finally { setChangingUserId(null); }
  }

  async function reviewOrganizer(action) {
    setError(''); setMessage('');
    try {
      const response = await api.patch('/admin/users', { userId: selectedUser._id, action, note: reviewNote });
      setSelectedUser(response.data.data);
      setUsers(current => current.map(item => item._id === response.data.data._id ? response.data.data : item));
      setReviewNote(''); setMessage('Organizer application updated successfully.');
    } catch (err) { setError(err.response?.data?.message || 'Unable to update application.'); }
  }
  async function accountAction(userId,action){if(action==='deleteAccount'&&!confirm('Soft-delete this account?'))return;try{const response=await api.patch('/admin/users',{userId,action});setUsers(current=>current.map(item=>item._id===userId?response.data.data:item));setMessage('Account updated successfully.');const logs=await api.get('/admin/audit-logs');setAuditLogs(logs.data.data||[])}catch(err){setError(err.response?.data?.message||'Account update failed')}}

  return (
    <ProtectedRoute allowedRoles={['admin']}>
      <Navbar />
      <main className="container mt-4">
        <h2 className="mb-4">Admin Dashboard</h2>
        {message && <div className="alert alert-success">{message}</div>}
        {error && <div className="alert alert-danger">{error}</div>}
        <ul className="nav nav-tabs mb-4">
          <li className="nav-item"><a className={`nav-link ${tab === 'events' ? 'active' : ''}`} href="#" onClick={e=>{e.preventDefault(); setTab('events');}}>Pending Events</a></li>
          <li className="nav-item"><a className={`nav-link ${tab === 'users' ? 'active' : ''}`} href="#" onClick={e=>{e.preventDefault(); setTab('users');}}>Users</a></li>
          <li className="nav-item"><a className={`nav-link ${tab === 'analytics' ? 'active' : ''}`} href="#" onClick={e=>{e.preventDefault(); setTab('analytics');}}>Analytics</a></li>
          <li className="nav-item"><a className={`nav-link ${tab === 'audit' ? 'active' : ''}`} href="#" onClick={e=>{e.preventDefault(); setTab('audit');}}>Audit Log</a></li>
        </ul>
        {loading && <LoadingSpinner />}
        {!loading && tab === 'events' && (
          <div className="table-responsive">
            <table className="table table-hover">
              <thead className="table-light">
                <tr>
                  <th>Title</th>
                  <th>Organizer</th>
                  <th>Date</th>
                  <th>Category</th>
                  <th>Review note</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {pending.length === 0 && <tr><td colSpan="6" className="text-center text-muted">No pending events</td></tr>}
                {pending.map(ev=> (
                  <tr key={ev._id}>
                    <td><strong>{ev.title}</strong></td>
                    <td>{ev.organizerId?.name || 'Unknown'}</td>
                    <td>{new Date(ev.date).toLocaleDateString()}</td>
                    <td>{ev.category}</td>
                    <td style={{minWidth: 280}}><textarea className="form-control form-control-sm" rows="2" maxLength="1000" value={eventNotes[ev._id] || ''} onChange={event=>setEventNotes(current=>({...current,[ev._id]:event.target.value}))} placeholder="Explain the requested improvements clearly and professionally..."/>{ev.reviewNotes?.length > 0 && <small className="text-muted d-block mt-1">Previous notes: {ev.reviewNotes.length}</small>}</td>
                    <td>
                      <div className="d-flex flex-wrap gap-1"><button className="btn btn-sm btn-success" onClick={()=>reviewEvent(ev._id,'approve')}>Approve</button><button className="btn btn-sm btn-outline-primary" onClick={()=>reviewEvent(ev._id,'note')}>Send Note</button><button className="btn btn-sm btn-danger" onClick={()=>reviewEvent(ev._id,'reject')}>Reject with Note</button></div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {!loading && tab === 'users' && (
          <><UsersTable users={users} currentUserId={currentUser?._id} changingUserId={changingUserId} onRoleChange={changeRole} onViewProfile={setSelectedUser} onAccountAction={accountAction} />
          {selectedUser && <div className="card shadow-sm mt-4"><div className="card-body p-4"><div className="d-flex justify-content-between"><div><h3>{selectedUser.name}</h3><p className="text-muted">{selectedUser.email}</p></div><button className="btn-close" onClick={() => setSelectedUser(null)} /></div><p><strong>About:</strong> {selectedUser.bio || 'Not provided'}</p><p><strong>Experience:</strong> {selectedUser.experience || 'Not provided'}</p><p><strong>Interests:</strong> {(selectedUser.interests || []).join(', ') || 'Not provided'}</p>{selectedUser.role === 'organizer' && <><hr/><h5>Application conversation</h5><div className="application-chat mb-3">{(selectedUser.applicationMessages || []).length === 0 && <p className="text-muted">No messages yet.</p>}{(selectedUser.applicationMessages || []).map(item => <div className={`chat-message ${item.senderRole}`} key={item._id}><strong>{item.senderRole === 'admin' ? 'Admin' : selectedUser.name}</strong><p>{item.message}</p><small>{new Date(item.createdAt).toLocaleString()}</small></div>)}</div><textarea className="form-control mb-2" rows="3" value={reviewNote} onChange={event => setReviewNote(event.target.value)} placeholder="Write rejection reason, requested changes, or advice..."/><div className="d-flex flex-wrap gap-2"><button className="btn btn-success" onClick={() => reviewOrganizer('approveOrganizer')}>Approve</button><button className="btn btn-danger" onClick={() => reviewOrganizer('rejectOrganizer')}>Reject with Note</button><button className="btn btn-outline-primary" onClick={() => reviewOrganizer('messageOrganizer')}>Send Note</button></div></>}</div></div>}</>
        )}
        {!loading && tab === 'analytics' && <AnalyticsDashboard data={analytics} />}
        {!loading&&tab==='audit'&&<div className="table-responsive"><table className="table"><thead><tr><th>Time</th><th>Admin</th><th>Action</th><th>Target</th><th>Details</th></tr></thead><tbody>{auditLogs.map(log=><tr key={log._id}><td>{new Date(log.createdAt).toLocaleString()}</td><td>{log.actorId?.name||'Admin'}</td><td><span className="nx-badge badge-social">{log.action}</span></td><td>{log.targetType} · {log.targetId}</td><td><code>{JSON.stringify(log.details)}</code></td></tr>)}</tbody></table></div>}
      </main>
      <Footer />
    </ProtectedRoute>
  )
}
