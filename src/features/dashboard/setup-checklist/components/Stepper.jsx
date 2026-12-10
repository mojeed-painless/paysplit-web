import { Briefcase, Wallet, FileText, Share2 } from 'lucide-react';

const STEPS = [
  { icon: Briefcase, label: 'Income', sub: 'Salary Info' },
  { icon: Wallet, label: 'Wallets', sub: 'Savings Pocket', subAlt: 'Savings Vault' },
  { icon: FileText, label: 'Recipients', sub: 'Beneficiary' },
  { icon: Share2, label: 'Rules', sub: 'Split Strategy' },
];

/* current: 0-3. Steps <= current are active; the connector leading
   out of the current step ends in a dot (unless it's the last step). */
function Stepper({ current, onStepClick, locked = false }) {
  return (
    <ol className="stepper" aria-label="Setup progress">
      {STEPS.map((s, i) => {
        const Icon = s.icon;
        const active = i <= current || (current === 3 && i === 3);
        const sub = i === 1 && current === 1 ? s.subAlt : s.sub;
        const connectorActive = i < current;
        const connectorDot = i === current && i < STEPS.length - 1;
        return (
          <li key={s.label} className="stepper__item" aria-current={i === current ? 'step' : undefined}>
            {i < STEPS.length - 1 && (
              <span className={`stepper__line${connectorActive || connectorDot ? ' stepper__line--active' : ''}${connectorDot ? ' stepper__line--dot' : ''}`} />
            )}
            <button
              type="button"
              className="stepper__control"
              onClick={() => onStepClick(i)}
              disabled={locked || i >= current}
              aria-label={`Go to ${s.label} step`}
            >
              <span className={`stepper__icon${active ? ' stepper__icon--active' : ''}`}>
                <Icon size={22} strokeWidth={2} />
              </span>
              <span className="stepper__label">{s.label}</span>
              <span className="stepper__sub">{sub}</span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}

export default Stepper;
