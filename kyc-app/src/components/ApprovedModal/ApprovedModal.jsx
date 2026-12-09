import { Check } from 'lucide-react';
import './ApprovedModal.css';

export default function ApprovedModal({ onContinue }) {
  return (
    <div className="kyc__overlay" role="presentation">
      <div className="kyc__modal kyc__modal--approved" role="alertdialog" aria-modal="true" aria-labelledby="kyc-approved-title">
        <div className="kyc__badge" aria-hidden="true">
          <span className="kyc__badge-ring">
            <span className="kyc__badge-core"><Check size={20} strokeWidth={3} /></span>
          </span>
        </div>
        <h2 id="kyc-approved-title" className="kyc__modal-title">Identity Approved</h2>
        <p className="kyc__modal-text">
          Your BVN and liveness check have been authenticated by the provider.
        </p>
        <button type="button" className="kyc__btn kyc__modal-action" onClick={onContinue} autoFocus>
          Continue to Setup Checklist
        </button>
      </div>
    </div>
  );
}
