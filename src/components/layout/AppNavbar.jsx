import { useState } from 'react';
import { Bell, Menu, Search, X } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import './AppNavbar.css';

const NAV_ITEMS = [
  { label: 'Dashboard', to: '/dashboard' },
  { label: 'Transactions', to: '/transactions' },
  { label: 'Destination', to: '/destination' },
  { label: 'Split Rules', to: '/split-rules' },
];

export default function AppNavbar({ onProfileClick, user = {} }) {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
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
          {NAV_ITEMS.map((item) => {
            const active = item.to && (
              pathname === item.to || pathname.startsWith(`${item.to}/`)
            );
            return (
              <li key={item.label} className="navbar__item">
                {item.to ? (
                  <Link
                    to={item.to}
                    className={`navbar__link${active ? ' navbar__link--active' : ''}`}
                    aria-current={active ? 'page' : undefined}
                    onClick={() => setOpen(false)}
                  >
                    {item.label}
                  </Link>
                ) : (
                  <span className="navbar__link" aria-disabled="true" title="Coming soon">
                    {item.label}
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="navbar__actions">
        <div className="navbar__utilities">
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
        </div>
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
