import { useState } from 'react';
import { ChevronRight, Search, Wallet } from 'lucide-react';
import './Activity.css';

const TABS = ['All Transactions', 'Wallets', 'Beneficiaries'];

export default function Activity({ rows, unavailable = false }) {
  const [tab, setTab] = useState(2);
  const empty = !rows || rows.length === 0;

  return (
    <section className="activity" aria-labelledby="activity-title">
      <header className="activity__head">
        <h2 id="activity-title" className="activity__title">Recent Activity &amp; Splits</h2>
        <label className="activity__search">
          <Search size={18} strokeWidth={1.75} />
          <input type="search" placeholder="Search" aria-label="Search activity" />
        </label>
        <div className="activity__tabs" role="tablist">
          {TABS.map((t, i) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={tab === i}
              className={`activity__tab ${tab === i ? 'activity__tab--active' : ''}`}
              onClick={() => setTab(i)}
            >
              {t}
            </button>
          ))}
        </div>
      </header>

      <div className="activity__table-wrap">
        <table className="activity__table">
          <thead>
            <tr>
              <th className="activity__check"><input type="checkbox" aria-label="Select all" /></th>
              <th>Destination / Rule</th>
              <th>Category</th>
              <th>Date</th>
              <th>Status</th>
              <th>Amount</th>
              <th />
            </tr>
          </thead>
          {!empty && (
            <tbody>
              {rows.map((r, i) => (
                <tr key={i}>
                  <td className="activity__check"><input type="checkbox" aria-label={`Select ${r.name}`} /></td>
                  <td>
                    <span className="activity__dest">
                      <span className="activity__dest-icon"><Wallet size={12} strokeWidth={2} /></span>
                      {r.name}
                    </span>
                  </td>
                  <td><span className="activity__cat">{r.category}</span></td>
                  <td>{r.date}</td>
                  <td><span className="pill pill--success">{r.status}</span></td>
                  <td className="activity__amount">{r.amount}</td>
                  <td className="activity__go"><ChevronRight size={18} strokeWidth={1.75} /></td>
                </tr>
              ))}
            </tbody>
          )}
        </table>
        {empty && (
          <div className="activity__empty">
            <p className="activity__empty-title">
              {unavailable ? 'Activity data unavailable' : 'No activity yet'}
            </p>
            <p className="activity__empty-text">
              {unavailable
                ? 'Recent transactions are not included in the dashboard API yet.'
                : 'Activities will be displayed here.'}
            </p>
          </div>
        )}
      </div>

      {!empty && (
        <footer className="activity__foot">
          <span>Showing 5 of 7 activity entries</span>
          <span className="link" aria-disabled="true" title="Full transaction history is coming soon">
            View Full Ledger <ChevronRight size={14} strokeWidth={1.75} />
          </span>
        </footer>
      )}
    </section>
  );
}
