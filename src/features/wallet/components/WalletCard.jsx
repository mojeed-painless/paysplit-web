import { Activity, ArrowRight, Briefcase, PiggyBank, Plane, Utensils, Wallet } from 'lucide-react';
import ProgressBar from './ProgressBar.jsx';
import './WalletCard.css';

const ICONS = {
  activity: Activity,
  briefcase: Briefcase,
  piggyBank: PiggyBank,
  plane: Plane,
  utensils: Utensils,
  wallet: Wallet,
};

export default function WalletCard({ wallet, onView }) {
  const Icon = ICONS[wallet.icon] || Wallet;
  return (
    <article className={`wallet-card wallet-card--${wallet.tone}`}>
      <header className="wallet-card__top">
        <div className="wallet-card__identity">
          <span className="wallet-card__icon"><Icon size={28} strokeWidth={1.75} aria-hidden="true" /></span>
          <div>
            <h3 className="wallet-card__name">{wallet.name}</h3>
            <p className="wallet-card__category">{wallet.category}</p>
          </div>
        </div>
        <p className="wallet-card__balance">{wallet.balance}</p>
      </header>
      <div className="wallet-card__goal">
        <div className="wallet-card__goal-row">
          <span>Target: {wallet.target}</span>
          <strong>{wallet.progress}%</strong>
        </div>
        <ProgressBar value={wallet.progress} label={`${wallet.name} progress`} />
      </div>
      <footer className="wallet-card__footer">
        <span className="wallet-card__created">Created: <span>{wallet.created}</span></span>
        <button className="wallet-card__link" onClick={() => onView(wallet)}>
          View wallet <ArrowRight size={14} aria-hidden="true" />
        </button>
      </footer>
    </article>
  );
}
