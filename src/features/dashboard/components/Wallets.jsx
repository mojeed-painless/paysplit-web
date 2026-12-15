import { Activity, ChevronRight, Plane, Wallet } from 'lucide-react';
import { SkeletonRows } from '../../../components/ui/Skeleton.jsx';
import './Wallets.css';

const ICONS = { plane: Plane, activity: Activity, wallet: Wallet };

export default function Wallets({
  items,
  loading = false,
  error = '',
  onRetry,
  onCreateWallet,
  onViewAll,
}) {
  const empty = !items || items.length === 0;

  return (
    <section className="wallets" aria-labelledby="wallets-title">
      <header className="wallets__head">
        <h2 id="wallets-title" className="wallets__title">Wallets</h2>
        <button
          type="button"
          className="wallets__view-all"
          aria-label="View all wallets"
          onClick={onViewAll}
        >
          <ChevronRight size={18} strokeWidth={1.75} />
        </button>
      </header>

      {loading ? (
        <SkeletonRows rows={3} columns={3} />
      ) : error ? (
        <div className="wallets__empty" role="alert">
          <p className="wallets__empty-title">Wallets unavailable</p>
          <p className="wallets__empty-text">{error}</p>
          <button type="button" className="btn btn--primary btn--sm" onClick={onRetry}>Retry</button>
        </div>
      ) : empty ? (
        <div className="wallets__empty">
          <p className="wallets__empty-title">No wallet yet</p>
          <p className="wallets__empty-text">
            You have no wallet to display yet. Create a wallet
          </p>
          <button type="button" className="btn btn--primary btn--sm" onClick={onCreateWallet}>Create Wallet</button>
        </div>
      ) : (
        <ul className="wallets__list">
          {items.slice(0, 3).map((w) => {
            const Icon = ICONS[w.icon] || Wallet;
            return (
              <li key={w.id || w.name} className={`wallets__item wallets__item--${w.tone}`}>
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
