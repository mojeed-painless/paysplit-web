import { ChevronRight, Eye, EyeOff } from 'lucide-react';
import './Summary.css';

function StatCard({ title, value, left, right, status, onClick }) {
  return (
    <article className="stat">
      <header className="stat__head">
        <h3 className="stat__title">{title}</h3>
        <button
          type="button"
          className="stat__action"
          aria-label={`View ${title.toLowerCase()}`}
          onClick={onClick}
        >
          <ChevronRight size={18} strokeWidth={1.75} />
        </button>
      </header>
      <p className="stat__value">{value}</p>
      <footer className="stat__foot">
        <span className="stat__left">{left}</span>
        {right && (
          <span className="stat__right">{right}</span>
        )}
        {status && <span className="pill pill--danger">{status}</span>}
      </footer>
    </article>
  );
}

export default function Summary({
  data,
  hidden,
  onToggle,
  onViewAccount,
  onViewSplitRules,
  onViewWallets,
  onSimulateCredit,
  user,
}) {
  const fullName = user?.fullName || [user?.firstName, user?.lastName].filter(Boolean).join(' ') || user?.name || '—';
  const maskedAccount = user?.maskedAccount || (user?.accountNumber ? `*****${user.accountNumber.slice(-4)}` : '—');

  return (
    <section className="summary" aria-label="Account summary">
      <div className="summary__balance">
        <p className="summary__label">Salary Account Balance</p>
        <p className="summary__amount">
          <span>{hidden ? '₦••••••' : data.balance}</span>
          <button
            type="button"
            className="summary__eye"
            onClick={onToggle}
            aria-label={hidden ? 'Show balance' : 'Hide balance'}
          >
            {hidden ? <EyeOff size={28} strokeWidth={1.5} /> : <Eye size={28} strokeWidth={1.5} />}
          </button>
        </p>
        <p className="summary__meta">
          {maskedAccount} {fullName}
          <button type="button" className="link summary__details" onClick={onViewAccount}>
            View Account Details
          </button>
        </p>
        {onSimulateCredit && (
          <button
            type="button"
            className="link summary__simulate-credit"
            onClick={onSimulateCredit}
          >
            Dev / QA: Simulate Credit
          </button>
        )}
      </div>

      <div className="summary__stats">
        <StatCard
          title="Split Allocation"
          value={data.splitAllocation.value}
          left={data.splitAllocation.left}
          right={data.splitAllocation.right}
          onClick={onViewSplitRules}
        />
        <StatCard
          title="Total in Wallets"
          value={data.totalWallets.value}
          left={data.totalWallets.left}
          right={data.totalWallets.right}
          onClick={onViewWallets}
        />
        <StatCard
          title="Expected Next Split Run"
          value={data.nextRun.value}
          left={data.nextRun.left}
          status={data.nextRun.status}
          onClick={onViewSplitRules}
        />
      </div>
    </section>
  );
}
