import React, { useState, useContext, useEffect } from 'react';
import { useRouter } from 'next/router';
import AuthContext from '../context/AuthContext';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import AlertMessage from '../components/common/AlertMessage';
import PasswordInput from '../components/common/PasswordInput';

export default function Register(){
  const { register, user } = useContext(AuthContext);
  const router = useRouter();
  const [form, setForm] = useState({ name: '', email: '', universityId: '', password: '', role: 'student' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [errors, setErrors] = useState({});

  useEffect(()=>{ if (user) router.push('/'); }, [user]);

  function validate(){
    const err = {};
    if (!form.name) err.name = 'Name required';
    if (!form.email || !/\S+@\S+/.test(form.email)) err.email = 'Valid email required';
    if (form.role === 'student' && !form.universityId.trim()) err.universityId = 'University ID is required';
    if (!form.password || form.password.length < 8) err.password = 'Password must be at least 8 characters';
    setErrors(err);
    return Object.keys(err).length === 0;
  }

  async function handle(e){
    e.preventDefault();
    if (!validate()) return;
    setError('');
    try {
      setLoading(true);
      const newUser = await register(form);
      router.push(newUser.role === 'organizer' ? '/organizer/dashboard' : '/');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally { setLoading(false); }
  }

  function handleChange(e){
    const { name, value } = e.target;
    setForm(prev=>({ ...prev, [name]: value }));
  }

  return (
    <>
      <Navbar />
      <main className="container mt-5" style={{minHeight: 'calc(100vh - 200px)'}}>
        <div className="row justify-content-center">
          <div className="col-md-5">
            <div className="card shadow">
              <div className="card-body p-4">
                <h3 className="card-title mb-4 text-center">Sign Up</h3>
                {error && <AlertMessage type="danger" message={error} />}
                <form onSubmit={handle}>
                  <div className="mb-3">
                    <label className="form-label">Full Name</label>
                    <input type="text" name="name" className="form-control" value={form.name} onChange={handleChange} />
                    {errors.name && <small className="text-danger">{errors.name}</small>}
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Email</label>
                    <input type="email" name="email" className="form-control" value={form.email} onChange={handleChange} />
                    {errors.email && <small className="text-danger">{errors.email}</small>}
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Role</label>
                    <select name="role" className="form-select" value={form.role} onChange={handleChange}>
                      <option value="student">Student</option>
                      <option value="organizer">Event Organizer</option>
                    </select>
                  </div>
                  {form.role === 'student' && <div className="mb-3">
                    <label className="form-label">University ID</label>
                    <input type="text" name="universityId" className="form-control" value={form.universityId} onChange={handleChange} autoComplete="off" />
                    {errors.universityId && <small className="text-danger">{errors.universityId}</small>}
                  </div>}
                  <div className="mb-3">
                    <label className="form-label">Password</label>
                    <PasswordInput name="password" value={form.password} onChange={handleChange} autoComplete="new-password" />
                    {errors.password && <small className="text-danger">{errors.password}</small>}
                  </div>
                  <button className="btn btn-primary w-100" disabled={loading}>{loading ? 'Registering...' : 'Sign Up'}</button>
                </form>
                <p className="text-center mt-3 text-muted">Already have account? <a href="/login">Login</a></p>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}
