import Modal from '../../components/ui/Modal.jsx';
import { CheckIcon, StarIcon } from '../../components/ui/Icons.jsx';
import './Welcome.css';

const STEPS = [
  { step: 'Step 1', title: 'Profile & Identity Verification', text: 'Biometric liveness' },
  { step: 'Step 2', title: 'Setup Checklist', text: 'Income, vaults & rules' },
];

export default function Welcome({ name = 'there', onClose, onDashboard, onKyc }) {
  return (
    <Modal
      titleId="welcome-title"
      title={`Welcome to PaySplit, ${name}`}
      subtitle="Your account and security credentials are confirmed. Let’s personalise your profile and set up your salary partitions in under 3 minutes."
      size="wide"
      shift={7}
      dismissible={false}
      onClose={onClose}
      hero={
        <div className="welcome__hero" aria-hidden="true">
          <div className="welcome__rays" />
          <div className="welcome__badge">
            <CheckIcon size={92} className="welcome__check" />
          </div>
        </div>
      }
      footer={
        <div className="welcome__actions">
          <button type="button" className="modal__button modal__button--outline" onClick={onDashboard}>
            Go to Dashboard
          </button>
          <button type="button" className="modal__button" onClick={onKyc}>
            Continue to KYC
          </button>
        </div>
      }
    >
      <ul className="welcome__steps">
        {STEPS.map((item) => (
          <li key={item.step} className="welcome__card">
            <span className="welcome__tag">
              <StarIcon size={14} />
              {item.step}
            </span>
            <h3 className="welcome__card-title">{item.title}</h3>
            <p className="welcome__card-text">{item.text}</p>
          </li>
        ))}
      </ul>
    </Modal>
  );
}
