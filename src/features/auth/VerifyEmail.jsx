import { useRef, useState } from 'react';
import Modal from '../../components/ui/Modal.jsx';
import { authApi } from '../../api/auth.js';
import { getFriendlyErrorMessage } from '../../utils/errorMessages.js';
import { extractSetupToken } from '../../utils/authHelpers.js';
import './auth-feedback.css';
import './VerifyEmail.css';

const LENGTH = 6;

export default function VerifyEmail({ email, onClose, onSubmit }) {
  const [digits, setDigits] = useState(Array(LENGTH).fill(''));
  const [active, setActive] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [infoMessage, setInfoMessage] = useState('');
  const refs = useRef([]);
  const firstDigitRef = useRef(null);

  const focusAt = (i) => refs.current[Math.max(0, Math.min(LENGTH - 1, i))]?.focus();

  const setDigit = (i, value) => {
    const next = [...digits];
    next[i] = value;
    setDigits(next);
  };

  const handleChange = (i, raw) => {
    const value = raw.replace(/\D/g, '').slice(-1);
    setDigit(i, value);
    if (value) focusAt(i + 1);
  };

  const handleKeyDown = (i, e) => {
    if (e.key === 'Backspace' && !digits[i]) focusAt(i - 1);
    if (e.key === 'ArrowLeft') focusAt(i - 1);
    if (e.key === 'ArrowRight') focusAt(i + 1);
  };

  const handlePaste = (e) => {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, LENGTH);
    if (!pasted) return;
    e.preventDefault();
    setDigits(Array.from({ length: LENGTH }, (_, i) => pasted[i] ?? ''));
    focusAt(pasted.length - 1);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setInfoMessage('');
    const code = digits.join('');
    if (code.length !== LENGTH) {
      setErrorMessage('Enter the 6-digit verification code sent to your email.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await authApi.verifyEmail({ email, code });
      const setupToken = extractSetupToken(response);
      if (!setupToken) {
        throw new Error('Verification succeeded, but no password setup token was returned.');
      }
      onSubmit(setupToken);
    } catch (error) {
      setErrorMessage(getFriendlyErrorMessage(error, 'Invalid or expired verification code.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    setErrorMessage('');
    setInfoMessage('');
    setSubmitting(true);
    try {
      const response = await authApi.resendEmailCode({ email });
      const wait = response?.resendAvailableInSeconds ?? response?.data?.resendAvailableInSeconds;
      setInfoMessage(
        wait > 0
          ? `Please wait ${wait} seconds before requesting another code.`
          : `A new verification code was sent to ${email}.`
      );
    } catch (error) {
      setErrorMessage(getFriendlyErrorMessage(error, 'Could not resend the verification code.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      titleId="verify-title"
      title="Please check your email"
      subtitle={`We’ve sent a code to ${email}`}
      initialFocusRef={firstDigitRef}
      shift={10}
      onClose={onClose}
    >
      <form className="verify" onSubmit={handleSubmit}>
        {infoMessage && <p className="auth-feedback auth-feedback--info" role="status">{infoMessage}</p>}
        {errorMessage && <p className="auth-feedback auth-feedback--error" role="alert">{errorMessage}</p>}
        <div className="verify__code" role="group" aria-label="6-digit verification code">
          {digits.map((digit, i) => (
            <input
              key={i}
              ref={(el) => {
                refs.current[i] = el;
                if (i === 0) firstDigitRef.current = el;
              }}
              className={`verify__digit${active === i ? ' verify__digit--active' : ''}`}
              type="text"
              inputMode="numeric"
              autoComplete={i === 0 ? 'one-time-code' : 'off'}
              maxLength={1}
              value={digit}
              aria-label={`Digit ${i + 1}`}
              onFocus={() => setActive(i)}
              onChange={(e) => handleChange(i, e.target.value)}
              onKeyDown={(e) => handleKeyDown(i, e)}
              onPaste={handlePaste}
            />
          ))}
        </div>

        <p className="verify__resend">
          Didn’t get a code?{' '}
          <button type="button" className="verify__resend-link" onClick={handleResend} disabled={submitting}>
            Click to resend
          </button>
          .
        </p>

        <button type="submit" className="modal__button verify__submit" disabled={submitting}>
          {submitting ? 'Verifying…' : 'Verify email'}
        </button>
      </form>
    </Modal>
  );
}
