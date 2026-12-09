import { Link } from 'react-router-dom';
import { LogoMark } from '../../components/ui/Icons.jsx';
import './Dashboard.css';

export default function Dashboard() {
  return (
    <div className="page dashboard">
      <header className="dashboard__header">
        <Link className="dashboard__brand" to="/" aria-label="PaySplit home">
          <LogoMark size={24} color="var(--color-primary)" />
          <span>Paysplit</span>
        </Link>
      </header>
      <main className="dashboard__main">
        <section className="dashboard__card">
          <p className="dashboard__eyebrow">Your PaySplit account</p>
          <h1 className="dashboard__title">Dashboard</h1>
          <p className="dashboard__description">
            Your account is ready. Continue KYC to finish setting up your profile.
          </p>
          <Link className="dashboard__action" to="/kyc">Continue to KYC</Link>
        </section>
      </main>
    </div>
  );
}
