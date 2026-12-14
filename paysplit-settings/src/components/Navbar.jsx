import { useContext, useState } from 'react';
import { Bell, Menu, Search, X } from 'lucide-react';
import { NAV_LINKS } from '../data.js';
import { NavContext } from '../NavContext.js';
import avatar from '../assets/paul-avatar.jpg';
import './Navbar.css';

function LogoMark() {
  return (
    <svg className="navbar__logo-mark" viewBox="0 0 28 28" width="28" height="28" aria-hidden="true">
      <rect x="1" y="1" width="26" height="26" rx="7" fill="#33a5f7" />
      <path d="M5 22L22 5" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M8 6h10M10 22h10" stroke="#fff" strokeWidth="0" />
    </svg>
  );
}

export default function Navbar({ active = 'Destination' }) {
  const [open, setOpen] = useState(false);
  const { navigate } = useContext(NavContext);
  return (
    <header className="navbar">
      <div className="navbar__inner">
        <a className="navbar__brand" href="/" aria-label="Paysplit home">
          <LogoMark />
          <span className="navbar__brand-name">Paysplit</span>
        </a>

        <nav className={`navbar__nav${open ? ' navbar__nav--open' : ''}`} aria-label="Primary">
          <ul className="navbar__list">
            {NAV_LINKS.map((label) => (
              <li key={label}>
                <a
                  href="#"
                  className={`navbar__link${label === active ? ' navbar__link--active' : ''}`}
                  aria-current={label === active ? 'page' : undefined}
                  onClick={(e) => { e.preventDefault(); setOpen(false); navigate(label); }}
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="navbar__actions">
          <button className="navbar__icon-btn" aria-label="Search"><Search size={20} /></button>
          <button className="navbar__icon-btn" aria-label="Notifications"><Bell size={20} /></button>
          <button className="navbar__profile" aria-label="Account: Paul" onClick={() => navigate('Profile')}>
            <img className="navbar__avatar" src={avatar} alt="" width="20" height="20" />
            <span className="navbar__profile-name">Paul</span>
          </button>
          <button
            className="navbar__toggle"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>
    </header>
  );
}
