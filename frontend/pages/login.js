import React, { useState, useContext, useEffect, useRef } from 'react';
import { useRouter } from 'next/router';
import AuthContext from '../context/AuthContext';
import Navbar from '../components/layout/Navbar';
import AlertMessage from '../components/common/AlertMessage';
import PasswordInput from '../components/common/PasswordInput';

export default function Login(){
  const { login, user, loading: authLoading } = useContext(AuthContext);
  const router = useRouter();
  const loginInProgress = useRef(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(()=>{
    if (!authLoading && user && !loginInProgress.current) {
      if (user.role === 'admin') router.replace('/admin/dashboard');
      else if (user.role === 'organizer') router.replace('/organizer/dashboard');
      else router.replace('/');
    }
  }, [authLoading, user, router]);

  async function handle(e){
    e.preventDefault();
    setError('');
    if (!email || !password) { setError('Email and password required'); return; }
    try {
      setLoading(true);
      loginInProgress.current = true;
      const u = await login(email, password);
      if (u.role === 'admin') await router.replace('/admin/dashboard');
      else if (u.role === 'organizer') await router.replace('/organizer/dashboard');
      else await router.replace('/');
    } catch (err) {
      loginInProgress.current = false;
      if (!err.response) setError('Cannot connect to the server. Please try again.');
      else if (err.response.status === 401) setError('Email or password is incorrect.');
      else if (err.response.status === 429) setError('Too many login attempts. Please wait a few minutes and try again.');
      else setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally { setLoading(false); }
  }

  return (
    <div className="auth-login-page">
      <Navbar />
      <main className="container auth-login-main">
        <div className="row justify-content-center w-100">
          <div className="col-md-5">
            <div className="card shadow">
              <div className="card-body p-4">
                <h3 className="card-title mb-4 text-center">Login</h3>
                {error && <AlertMessage key={error} type="danger" message={error} />}
                <form onSubmit={handle}>
                  <div className="mb-3">
                    <label className="form-label">Email</label>
                    <input type="email" className="form-control" value={email} onChange={e=>setEmail(e.target.value)} autoComplete="email" required />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Password</label>
                    <PasswordInput value={password} onChange={e=>setPassword(e.target.value)} />
                  </div>
                  <button className="btn btn-primary w-100" disabled={loading}>{loading ? 'Logging in...' : 'Login'}</button>
                </form>
                <p className="text-center mt-3 mb-1"><a href="/forgot-password">Forgot password?</a></p><p className="text-center text-muted">No account? <a href="/register">Sign up</a></p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
