import Modal from '../../../../components/ui/Modal.jsx';
import { CheckIcon } from '../../../../components/ui/Icons.jsx';
import '../../../auth/Welcome.css';
import './ApprovedModal.css';

export default function ApprovedModal({ onContinue }) {
  return (
    <Modal
      titleId="kyc-approved-title"
      title="Identity Approved"
      size="small"
      shift={7}
      dismissible={false}
      onClose={() => {}}
      hero={
        <div className="welcome__hero" aria-hidden="true">
          <div className="welcome__rays" />
          <div className="welcome__badge">
            <CheckIcon size={92} className="welcome__check" />
          </div>
        </div>
      }
      footer={
        <div className="welcome__actions kyc-approved__actions">
          <button type="button" className="modal__button" onClick={onContinue}>
            Continue to Setup Checklist
          </button>
        </div>
      }
    >
      <p className="kyc-approved__text">
        Your BVN and liveness check have been authenticated by the provider.
      </p>
    </Modal>
  );
}
