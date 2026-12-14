import { useState } from 'react';
import { walletsApi } from '../../../api/wallets.js';
import { getFriendlyErrorMessage } from '../../../utils/errorMessages.js';
import Modal, { Field } from './Modal.jsx';

export default function MoveFundsModal({ wallet, onClose, onMoved }) {
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const moveFunds = async () => {
    const numericAmount = Number(amount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setError('Enter an amount greater than zero.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      await walletsApi.moveFunds(wallet.id, { amountNaira: amount });
      await onMoved();
      onClose();
    } catch (moveError) {
      setError(getFriendlyErrorMessage(moveError, 'Unable to move funds.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      title="Move Funds"
      onClose={onClose}
      footer={(
        <>
          <button type="button" className="btn btn--outline btn--lg" onClick={onClose} disabled={loading}>
            Cancel
          </button>
          <button type="button" className="btn btn--primary btn--lg" onClick={moveFunds} disabled={loading}>
            {loading ? 'Moving…' : 'Move funds'}
          </button>
        </>
      )}
    >
      {error && <p className="field--full" role="alert">{error}</p>}
      <Field label="Amount to move back to salary (₦)" htmlFor="move-amount" className="field--full">
        <div className="field__control">
          <input
            id="move-amount"
            className="field__input"
            type="number"
            min="0"
            step="any"
            inputMode="decimal"
            placeholder="Enter amount"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            disabled={loading}
          />
        </div>
      </Field>
    </Modal>
  );
}
