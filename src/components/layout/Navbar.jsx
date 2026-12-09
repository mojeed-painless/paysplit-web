import { useState } from 'react';
import { LogoMark, ArrowRight } from '../ui/Icons.jsx';
import './Navbar.css';

const LINKS = [
  { label: 'About PaySplit', href: '#about' },
  { label: 'Blog', href: '#blog' },
  { label: 'Contact', href: '#contact' },
];

export default function Navbar({ onLogin, onGetStarted }) {
  const [open, setOpen] = useState(false);

  return (
    <header className="navbar">
      <a className="navbar__brand" href="/" aria-label="Paysplit home">
        <LogoMark className="navbar__logo" size={24} color="var(--color-primary)" />
        <span className="navbar__brand-name">Paysplit</span>
      </a>

      <nav
        id="primary-navigation"
        className={`navbar__nav${open ? ' navbar__nav--open' : ''}`}
        aria-label="Primary"
      >
        <ul className="navbar__links">
          {LINKS.map((link) => (
            <li key={link.label} className="navbar__item">
              <a className="navbar__link" href={link.href} onClick={() => setOpen(false)}>
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="navbar__actions">
          <button
            type="button"
            className="navbar__login"
            onClick={() => {
              setOpen(false);
              onLogin();
            }}
          >
            Login
            <ArrowRight className="navbar__arrow" />
          </button>
          <button
            type="button"
            className="navbar__cta"
            onClick={() => {
              setOpen(false);
              onGetStarted();
            }}
          >
            Get Started
            <ArrowRight className="navbar__arrow" />
          </button>
        </div>
      </nav>

      <button
        type="button"
        className="navbar__toggle"
        aria-expanded={open}
        aria-controls="primary-navigation"
        onClick={() => setOpen((v) => !v)}
      >
        <span className="visually-hidden">{open ? 'Close menu' : 'Open menu'}</span>
        <span className="navbar__toggle-bar" />
        <span className="navbar__toggle-bar" />
        <span className="navbar__toggle-bar" />
      </button>
    </header>
  );
}
