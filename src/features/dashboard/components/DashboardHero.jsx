import { Bell, ChevronRight, Plus, Upload } from 'lucide-react';
import './DashboardHero.css';

export default function DashboardHero({ notification, firstName = 'there', onCreateWallet }) {
  return (
    <section className="dashboard-hero" aria-labelledby="hero-title">
      <div className="hero__glow" aria-hidden="true" />

      <div className="hero__greeting">
        <h1 id="hero-title" className="hero__title">
          Good Afternoon, {firstName}!
        </h1>
        <p className="hero__date">
          Saturday, <span>December 25th, 2025</span>
        </p>
      </div>
      <aside className="hero__notice" aria-label="Notification">
        <div className="hero__notice-container">
          <div className="hero__notice-head">
            <span className="hero__notice-title">
              <Bell size={14} strokeWidth={1.75} />
              Notification
            </span>
            <span className="hero__notice-view" aria-disabled="true" title="Notifications are coming soon">
              View <ChevronRight size={14} strokeWidth={1.75} />
            </span>
          </div>
          <p className="hero__notice-text">{notification}</p>
          <div className="hero__dots" aria-hidden="true">
            <span className="hero__dot hero__dot--active" />
            <span className="hero__dot" />
            <span className="hero__dot" />
          </div>
        </div>
      </aside>

      <div className="hero__actions">
        <button type="button" className="hero__btn hero__btn--ghost">
          Export <Upload size={16} strokeWidth={1.75} />
        </button>
        <button type="button" className="hero__btn hero__btn--primary" onClick={onCreateWallet}>
          <Plus size={16} strokeWidth={1.75} /> Create Wallet
        </button>
      </div>
    </section>
  );
}
