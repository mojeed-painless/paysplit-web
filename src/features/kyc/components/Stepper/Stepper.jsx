import { Check, FileUser } from 'lucide-react';
import './Stepper.css';
import fileLogo from '../../../../../public/assets/stepper-image.png'

const STEPS = ['Profile Basics', 'Identity Verification', 'Biometrics Liveness'];

export default function Stepper({ current }) {
  return (
    <aside className="kyc__stepper" aria-label="KYC progress">
      <div className="kyc__stepper-art" aria-hidden="true">
        <img src={fileLogo} alt="" />
      </div>

      <ol className="kyc__stepper-list">
        {STEPS.map((label, i) => {
          const status = i < current ? 'done' : i === current ? 'active' : 'pending';
          return (
            <li
              key={label}
              className={`kyc__stepper-item kyc__stepper-item--${status}`}
              aria-current={status === 'active' ? 'step' : undefined}
            >
              <span className="kyc__stepper-dot">
                {status === 'done' && <Check size={10} strokeWidth={3} />}
                {status === 'active' && <span className="kyc__stepper-dot-core" />}
              </span>
              <span className="kyc__stepper-label">{label}</span>
            </li>
          );
        })}
      </ol>

      <p className="kyc__stepper-note">
        We’ll use this number for verification and messages about your account.
      </p>
    </aside>
  );
}
