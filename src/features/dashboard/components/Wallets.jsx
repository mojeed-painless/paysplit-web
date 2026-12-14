import { Activity, ChevronRight, Plane, Wallet } from 'lucide-react';
import './Wallets.css';

const ICONS = { plane: Plane, activity: Activity, wallet: Wallet };

export default function Wallets({ items, unavailable = false, onCreateWallet }) {
  const empty = !items || items.length === 0;

  return (
    <section className="wallets" aria-labelledby="wallets-title">
      <header className="wallets__head">
        <h2 id="wallets-title" className="wallets__title">Wallets</h2>
        <ChevronRight size={18} strokeWidth={1.75} />
      </header>

      {empty ? (
        <div className="wallets__empty">
          <p className="wallets__empty-title">
            {unavailable ? 'Wallet details unavailable' : 'No wallet yet'}
          </p>
          <p className="wallets__empty-text">
            {unavailable
              ? 'Wallet details are not included in the dashboard API response yet.'
              : 'You have no wallet to display yet. Create a wallet'}
          </p>
          {!unavailable && <button type="button" className="btn btn--primary btn--sm" onClick={onCreateWallet}>Create Wallet</button>}
        </div>
      ) : (
        <ul className="wallets__list">
          {items.map((w) => {
            const Icon = ICONS[w.icon] || Wallet;
            return (
              <li key={w.name} className={`wallets__item wallets__item--${w.tone}`}>
                <span className="wallets__icon"><Icon size={22} strokeWidth={1.75} /></span>
                <div className="wallets__text">
                  <p className="wallets__name">{w.name}</p>
                  <p className="wallets__tag">{w.tag}</p>
                </div>
                <p className="wallets__amount">{w.amount}</p>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
