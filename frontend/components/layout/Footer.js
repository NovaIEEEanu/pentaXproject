import React, { useContext } from 'react';
import Link from 'next/link';
import PreferencesContext from '../../context/PreferencesContext';

export default function Footer() {
  const { t } = useContext(PreferencesContext);
  return <footer className="site-footer" id="contact"><div className="container py-5">
    <div className="row g-4">
      <div className="col-lg-5"><Link href="/"><a className="footer-brand">Penta Events</a></Link><p className="footer-intro">A smarter way to discover, organize, and join experiences across your campus community.</p></div>
      <div className="col-6 col-lg-2"><h6>{t('Explore')}</h6><a href="/#events">{t('Events')}</a><a href="/#about">{t('About Penta')}</a><Link href="/register"><a>{t('Join Us')}</a></Link></div>
      <div className="col-6 col-lg-2"><h6>{t('Account')}</h6><Link href="/login"><a>{t('Login')}</a></Link><Link href="/profile"><a>{t('Profile')}</a></Link><Link href="/my-events"><a>{t('My Events')}</a></Link></div>
      <div className="col-lg-3"><h6>{t('Contact')}</h6><a href="mailto:events@penta.edu">events@penta.edu</a><a href="tel:+96260000000">+962 6 000 0000</a><span>Student Affairs Building<br />Campus Main Road</span></div>
    </div>
    <div className="footer-bottom"><span>Copyright {new Date().getFullYear()} PentaX Events. All rights reserved.</span><div><a href="#">{t('Privacy')}</a><a href="#">{t('Terms')}</a></div></div>
  </div></footer>;
}
