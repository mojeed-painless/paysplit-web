import { useState } from 'react';
import { Bell, Menu, Search, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { NAV_LINKS } from '../data.js';
import './DashboardNavbar.css';

const DASHBOARD_ROUTE = '/dashboard';

export default function DashboardNavbar({ onProfileClick, user = {} }) {
  const [open, setOpen] = useState(false);
  const firstName = user.firstName || user.name || 'Account';
  const fullName = user.fullName || [user.firstName, user.lastName].filter(Boolean).join(' ') || firstName;

  return (
    <header className="navbar">
      <div className="navbar__brand">
        <div className="navbar__logo"><img src="/assets/dashboard/paysplit-logo.png" alt="" /></div>
        <span className="navbar__brand-name">Paysplit</span>
      </div>

      <nav
        id="primary-nav"
        className={`navbar__nav ${open ? 'navbar__nav--open' : ''}`}
        aria-label="Primary"
      >
        <ul className="navbar__list">
          {NAV_LINKS.map((label, i) => (
            <li key={label} className="navbar__item">
              {i === 0 ? (
                <Link
                  to={DASHBOARD_ROUTE}
                  className="navbar__link navbar__link--active"
                  aria-current="page"
                  onClick={() => setOpen(false)}
                >
                  {label}
                </Link>
              ) : (
                <span className="navbar__link" aria-disabled="true" title="Coming soon">
                  {label}
                </span>
              )}
            </li>
          ))}
        </ul>
      </nav>

      <div className="navbar__actions">
        <button type="button" className="navbar__icon-btn" aria-label="Search">
          <Search size={18} strokeWidth={1.75} />
        </button>
        <button type="button" className="navbar__icon-btn" aria-label="Notifications">
          <Bell size={18} strokeWidth={1.75} />
        </button>
        <button type="button" className="navbar__profile" onClick={onProfileClick} aria-haspopup="dialog">
          {user.profileImageUrl ? (
            <img className="navbar__avatar" src={user.profileImageUrl} alt={`${fullName} profile`} />
          ) : (
            <span className="navbar__avatar" aria-hidden="true">{firstName.charAt(0).toUpperCase()}</span>
          )}
          <span className="navbar__profile-name">{firstName}</span>
        </button>
        <button
          type="button"
          className="navbar__toggle"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          aria-controls="primary-nav"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X size={20} strokeWidth={1.75} /> : <Menu size={20} strokeWidth={1.75} />}
        </button>
      </div>
    </header>
  );
}
