import { useState } from 'react';
import { getFriendlyErrorMessage } from '../../../utils/errorMessages.js';
import Modal from './Modal.jsx';

export default function ConfirmDialog({
  title,
  message,
  confirmLabel = 'Confirm',
  onClose,
  onConfirm,
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const confirm = async () => {
    setLoading(true);
    setError('');
    try {
      await onConfirm();
      onClose();
    } catch (actionError) {
      setError(getFriendlyErrorMessage(actionError, 'Unable to complete this action.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      title={title}
      onClose={onClose}
      footer={(
        <>
          <button type="button" className="btn btn--outline btn--lg" onClick={onClose} disabled={loading}>
            Cancel
          </button>
          <button
            type="button"
            className="btn btn--primary btn--lg"
            onClick={confirm}
            disabled={loading}
            style={{ backgroundColor: '#e5484d' }}
          >
            {loading ? 'Please wait…' : confirmLabel}
          </button>
        </>
      )}
    >
      <p className="field--full">{message}</p>
      {error && <p className="field--full" role="alert">{error}</p>}
    </Modal>
  );
}
