import { useState } from 'react';
import { Menu, RefreshCw, Search, User, X } from 'lucide-react';
import './Navbar.css';

const LINKS = ['Dashboard', 'Transactions', 'My Wallet', 'Split Rules'];

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="kyc__navbar">
      <div className="kyc__navbar-inner">
        <a className="kyc__navbar-brand" href="/" aria-label="Paysplit home">
          <span className="kyc__navbar-logo" aria-hidden="true" />
          <span className="kyc__navbar-brand-name">Paysplit</span>
        </a>

        <nav
          className={`kyc__navbar-nav ${open ? 'kyc__navbar-nav--open' : ''}`}
          aria-label="Primary"
        >
          {LINKS.map((label) => (
            <a
              key={label}
              href="/"
              className={`kyc__navbar-link ${label === 'Dashboard' ? 'kyc__navbar-link--active' : ''}`}
              aria-current={label === 'Dashboard' ? 'page' : undefined}
            >
              {label}
            </a>
          ))}
        </nav>

        <div className="kyc__navbar-actions">
          <button type="button" className="kyc__navbar-icon-btn" aria-label="Refresh">
            <RefreshCw size={14} strokeWidth={1.75} />
          </button>
          <button type="button" className="kyc__navbar-icon-btn" aria-label="Search">
            <Search size={14} strokeWidth={1.75} />
          </button>
          <button type="button" className="kyc__navbar-user">
            <User size={14} strokeWidth={1.75} />
            <span className="kyc__navbar-user-name">Paul</span>
          </button>
          <button
            type="button"
            className="kyc__navbar-toggle"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>
    </header>
  );
}
