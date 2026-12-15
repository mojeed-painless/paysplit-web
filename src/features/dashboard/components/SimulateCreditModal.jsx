import { useState } from 'react';
import Modal from '../../../components/ui/Modal.jsx';
import { salaryAccountApi } from '../../../api/salaryAccount.js';
import { getFriendlyErrorMessage } from '../../../utils/errorMessages.js';
import './SimulateCreditModal.css';

export default function SimulateCreditModal({ onClose, onSuccess }) {
  const [amountNaira, setAmountNaira] = useState('850000');
  const [senderName, setSenderName] = useState('Talent Nation');
  const [narration, setNarration] = useState('Monthly salary');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMessage('');
    setSubmitting(true);

    try {
      const response = await salaryAccountApi.simulateCredit({
        amountNaira,
        senderName,
        narration,
      });
      await onSuccess(response);
      onClose();
    } catch (error) {
      if (error?.status === 403 && error?.code === 'SIMULATION_DISABLED') {
        setErrorMessage('Payment simulation is disabled on the backend.');
      } else if (error?.status === 403 && error?.code === 'KYC_REQUIRED') {
        setErrorMessage('Complete KYC verification before simulating a salary credit.');
      } else {
        setErrorMessage(getFriendlyErrorMessage(error, 'Could not simulate salary credit.'));
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      titleId="simulate-credit-title"
      title="Simulate Salary Credit"
      subtitle="Dev / QA only"
      onClose={onClose}
      footer={(
        <div className="simulate-credit__actions">
          <button
            type="button"
            className="modal__button modal__button--outline"
            onClick={onClose}
            disabled={submitting}
          >
            Cancel
          </button>
          <button
            type="submit"
            form="simulate-credit-form"
            className="modal__button"
            disabled={submitting}
          >
            {submitting ? 'Simulating…' : 'Send Test Credit'}
          </button>
        </div>
      )}
    >
      <form id="simulate-credit-form" className="simulate-credit" onSubmit={handleSubmit}>
        <label className="simulate-credit__field">
          <span>Amount (₦)</span>
          <input
            type="number"
            min="0.01"
            step="0.01"
            inputMode="decimal"
            required
            value={amountNaira}
            onChange={(event) => setAmountNaira(event.target.value)}
          />
        </label>
        <label className="simulate-credit__field">
          <span>Sender name (optional)</span>
          <input
            type="text"
            value={senderName}
            onChange={(event) => setSenderName(event.target.value)}
          />
        </label>
        <label className="simulate-credit__field">
          <span>Narration (optional)</span>
          <input
            type="text"
            value={narration}
            onChange={(event) => setNarration(event.target.value)}
          />
        </label>
        {errorMessage && (
          <p className="simulate-credit__error" role="alert">{errorMessage}</p>
        )}
      </form>
    </Modal>
  );
}
