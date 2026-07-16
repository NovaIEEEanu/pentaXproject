import React, { useContext, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import AuthContext from '../../context/AuthContext';
import PreferencesContext from '../../context/PreferencesContext';

export default function Navbar(){
  const { user, logout } = useContext(AuthContext);
  const { language, theme, setLanguage, toggleTheme, t } = useContext(PreferencesContext);
  const [menuOpen, setMenuOpen] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    function closeMenu(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) setMenuOpen(false);
    }
    document.addEventListener('mousedown', closeMenu);
    return () => document.removeEventListener('mousedown', closeMenu);
  }, []);

  function handleLogout() {
    setMenuOpen(false);
    logout();
  }
  return (
    <nav className="navbar navbar-expand-lg navbar-dark nx-navbar fixed-top py-3">
      <div className="container">
        <Link href="/"><a className="navbar-brand">Penta<span className="brand-x">X</span> <small className="fw-normal opacity-75">{t('Campus Events')}</small></a></Link>
        <button className="navbar-toggler" type="button" aria-expanded={navOpen} aria-label="Toggle navigation" onClick={() => setNavOpen(open => !open)}>
          <span className="navbar-toggler-icon"></span>
        </button>
        <div className={`collapse navbar-collapse ${navOpen ? 'show' : ''}`} id="navmenu">
          <ul className="navbar-nav me-auto mb-2 mb-lg-0">
            <li className="nav-item"><Link href="/"><a className="nav-link">{t('Events')}</a></Link></li>
            <li className="nav-item"><a className="nav-link" href="/#about">{t('About')}</a></li>
            <li className="nav-item"><a className="nav-link" href="/#contact">{t('Contact')}</a></li>
            {user && user.role === 'organizer' && (
              <li className="nav-item"><Link href="/organizer/dashboard"><a className="nav-link">{t('Dashboard')}</a></Link></li>
            )}
            {user && user.role === 'admin' && (
              <li className="nav-item"><Link href="/admin/dashboard"><a className="nav-link">{t('Admin')}</a></Link></li>
            )}
          </ul>

          <ul className="navbar-nav ms-auto">
            <li className="nav-item d-flex align-items-center gap-2 me-lg-2 nx-preferences">
              <button type="button" className="btn nx-pref-btn" onClick={() => setLanguage(language === 'en' ? 'ar' : 'en')} aria-label="Change language">{language === 'en' ? 'العربية' : 'English'}</button>
              <button type="button" className="btn nx-pref-btn" onClick={toggleTheme} aria-label="Change color mode" title={theme === 'dark' ? 'Light mode' : 'Dark mode'}>{theme === 'dark' ? '☀' : '☾'}</button>
            </li>
            {!user && (
              <>
                <li className="nav-item"><Link href="/login"><a className="nav-link">{t('Login')}</a></Link></li>
                <li className="nav-item"><Link href="/register"><a className="btn btn-outline-light ms-2">{t('Sign Up')}</a></Link></li>
              </>
            )}
            {user && (
              <li className="nav-item dropdown" ref={menuRef}>
                <button className="btn nav-link nx-user-pill dropdown-toggle" type="button" aria-expanded={menuOpen} onClick={() => setMenuOpen(open => !open)}>{user.name} · {user.role}</button>
                <ul className={`dropdown-menu dropdown-menu-end ${menuOpen ? 'show' : ''}`}>
                  <li><Link href="/profile"><a className="dropdown-item" onClick={() => setMenuOpen(false)}>{t('Profile')}</a></Link></li>
                  {user.role === 'student' && <li><Link href="/my-events"><a className="dropdown-item" onClick={() => setMenuOpen(false)}>{t('My Events')}</a></Link></li>}
                  <li><hr className="dropdown-divider" /></li>
                  <li><button className="dropdown-item text-danger" onClick={handleLogout}>{t('Logout')}</button></li>
                </ul>
              </li>
            )}
          </ul>
        </div>
      </div>
    </nav>
  )
}
