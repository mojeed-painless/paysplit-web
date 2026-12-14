import { useContext, useState } from 'react';
import { Activity, ArrowRight, ChevronDown, ChevronRight, Copy, Plane, Wallet } from 'lucide-react';
import PageShell from '../components/PageShell.jsx';
import Toggle from '../components/Toggle.jsx';
import { NavContext } from '../NavContext.js';
import { NOTIFICATION_CHANNELS, NOTIFICATION_ITEMS, PAYDAYS, WALLETS } from '../data.js';
import avatar from '../assets/paul-avatar.jpg';
import './ProfilePage.css';

const ICONS = { plane: Plane, activity: Activity, wallet: Wallet };
const copy = (text) => navigator.clipboard?.writeText(text);

function FormField({ id, label, children, className = '' }) {
  return (
    <div className={`form-field ${className}`}>
      <label className="form-field__label" htmlFor={id}>{label}</label>
      {children}
    </div>
  );
}

function Select({ id, value, onChange, options }) {
  return (
    <div className="form-field__control">
      <select id={id} className="form-field__select" value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => <option key={o}>{o}</option>)}
      </select>
      <ChevronDown className="form-field__chevron" size={22} aria-hidden="true" />
    </div>
  );
}

function Combo({ id, prefixId, prefix, onPrefix, prefixOptions, prefixWidth, children }) {
  return (
    <div className="combo">
      <div className="combo__prefix" style={{ width: prefixWidth }}>
        <select id={prefixId} aria-label="Prefix" className="combo__select" value={prefix} onChange={(e) => onPrefix(e.target.value)}>
          {prefixOptions.map((o) => <option key={o}>{o}</option>)}
        </select>
        <ChevronDown className="combo__chevron" size={16} aria-hidden="true" />
      </div>
      {children}
    </div>
  );
}

export default function ProfilePage() {
  const { navigate } = useContext(NavContext);
  const [form, setForm] = useState({
    first: 'Paul', last: 'clarke', email: 'paulclarke@gmail.com', code: '+1', phone: '',
    employer: 'Talent Nation', currency: 'NGN', salary: '₦850,000', payday: '28th',
  });
  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));
  const input = (k) => ({ value: form[k], onChange: (e) => set(k)(e.target.value) });

  const [channel, setChannel] = useState(NOTIFICATION_CHANNELS[0]);
  const [toggles, setToggles] = useState(() =>
    Object.fromEntries(NOTIFICATION_CHANNELS.map((c) => [c, [true, true, true, false]]))
  );
  const flip = (i, v) => setToggles((t) => ({ ...t, [channel]: t[channel].map((x, j) => (j === i ? v : x)) }));

  return (
    <PageShell
      title="Profile & Setting"
      activeNav={null}
      breadcrumb={[{ label: 'Dashboard', onClick: () => {} }, { label: 'Profile & Setting' }]}
    >
      <div className="split">
        <aside className="profile-side">
          <section className="profile-card" aria-label="Profile">
            <div className="profile-card__identity">
              <img className="profile-card__avatar" src={avatar} alt="Portrait of Paul Clarke" width="80" height="80" />
              <div>
                <h2 className="profile-card__name">Paul Clarke</h2>
                <p className="profile-card__tier">Tier 2</p>
              </div>
            </div>
            <dl className="profile-card__meta">
              <div className="profile-card__row">
                <dt>Account ID:</dt>
                <dd>
                  USER0842196
                  <button className="profile-card__copy" aria-label="Copy account ID" onClick={() => copy('USER0842196')}><Copy size={20} fill="currentColor" /></button>
                </dd>
              </div>
              <div className="profile-card__row"><dt>Member since:</dt><dd>January 2024</dd></div>
            </dl>
            <button className="btn btn--outline-primary btn--lg profile-card__photo-btn">Change profile photo</button>
          </section>

          <section className="panel profile-panel" aria-label="Account and support">
            <h2 className="profile-panel__title">Account Details</h2>
            <div className="account-card">
              <div className="account-card__top">
                <span>Account Number:</span>
                <button aria-label="Copy account number" onClick={() => copy('1029384756')}><Copy size={20} fill="currentColor" color="#000" /></button>
              </div>
              <p className="account-card__number">1029384756</p>
              <p className="account-card__label">Account Name:</p>
              <p className="account-card__value">Paul Clarke</p>
              <p className="account-card__label">Bank Name:</p>
              <p className="account-card__value">Providus Bank / PaySplit</p>
            </div>

            <h2 className="profile-panel__title profile-panel__title--spaced">Wallets</h2>
            <ul className="wallet-rows">
              {WALLETS.map((w) => {
                const Icon = ICONS[w.icon];
                return (
                  <li key={w.id}>
                    <button className={`wallet-row wallet-row--${w.tone}`} onClick={() => navigate('Destination')}>
                      <span className="wallet-row__icon"><Icon size={24} strokeWidth={1.75} aria-hidden="true" /></span>
                      <span className="wallet-row__text">
                        <span className="wallet-row__name">{w.name}</span>
                        <span className="wallet-row__category">{w.category}</span>
                      </span>
                      <span className="wallet-row__balance">{w.balance}</span>
                      <ChevronRight size={20} aria-hidden="true" />
                    </button>
                  </li>
                );
              })}
            </ul>

            <h2 className="profile-panel__title profile-panel__title--spaced">Here to help</h2>
            <div className="help-card">
              <p className="help-card__text">Questions about your account? Our support team is available around the clock.</p>
              <a className="help-card__link" href="#" onClick={(e) => e.preventDefault()}>Contact support <ArrowRight size={14} aria-hidden="true" /></a>
            </div>
          </section>
        </aside>

        <div className="panel settings-panel">
          <section aria-labelledby="personal-title">
            <h2 id="personal-title" className="settings-panel__title">Personal details</h2>
            <div className="settings-card form-grid">
              <FormField id="first-name" label="First name"><input id="first-name" className="form-field__input" autoComplete="given-name" {...input('first')} /></FormField>
              <FormField id="last-name" label="Last name"><input id="last-name" className="form-field__input" autoComplete="family-name" {...input('last')} /></FormField>
              <FormField id="email" label="Email address"><input id="email" type="email" className="form-field__input" autoComplete="email" {...input('email')} /></FormField>
              <FormField id="phone" label="Phone Number">
                <Combo prefixId="phone-code" prefix={form.code} onPrefix={set('code')} prefixOptions={['+1', '+234', '+44']} prefixWidth={72}>
                  <input id="phone" type="tel" className="combo__input" placeholder="345 567 4567" autoComplete="tel-national" {...input('phone')} />
                </Combo>
              </FormField>
            </div>
          </section>

          <section aria-labelledby="salary-title">
            <h2 id="salary-title" className="settings-panel__title">Salary Income Source</h2>
            <div className="settings-card form-grid">
              <FormField id="employer" label="Employer" className="form-field--full"><input id="employer" className="form-field__input" {...input('employer')} /></FormField>
              <FormField id="salary" label="Monthly Salary Amount">
                <Combo prefixId="salary-currency" prefix={form.currency} onPrefix={set('currency')} prefixOptions={['NGN', 'USD', 'GBP']} prefixWidth={90}>
                  <input id="salary" inputMode="numeric" className="combo__input" {...input('salary')} />
                </Combo>
              </FormField>
              <FormField id="payday" label="Expected Payday Day of Month">
                <Select id="payday" value={form.payday} onChange={set('payday')} options={PAYDAYS} />
              </FormField>
            </div>
          </section>

          <section aria-labelledby="notif-title">
            <h2 id="notif-title" className="settings-panel__title">Notifications</h2>
            <div className="settings-card">
              <div className="notif-tabs" role="tablist" aria-label="Notification channel">
                {NOTIFICATION_CHANNELS.map((c) => (
                  <button key={c} role="tab" aria-selected={c === channel} className={`notif-tabs__item${c === channel ? ' notif-tabs__item--active' : ''}`} onClick={() => setChannel(c)}>{c}</button>
                ))}
              </div>
              <ul className="notif-list">
                {NOTIFICATION_ITEMS.map((text, i) => (
                  <li key={i} className="notif-list__item">
                    <span>{text}</span>
                    <Toggle checked={toggles[channel][i]} onChange={(v) => flip(i, v)} label={`${channel}: ${text}`} />
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section aria-labelledby="security-title">
            <h2 id="security-title" className="settings-panel__title">Security</h2>
            <div className="settings-card security">
              <div>
                <p className="security__title">Password</p>
                <p className="security__meta">Last updated 24.04.2024</p>
              </div>
              <button className="btn btn--outline-primary security__btn">Change password</button>
            </div>
          </section>
        </div>
      </div>
    </PageShell>
  );
}
