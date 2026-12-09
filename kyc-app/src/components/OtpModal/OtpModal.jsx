import { useRef } from 'react';
import './OtpModal.css';

const LENGTH = 6;

export default function OtpModal({ phoneTail = '78', code, onCodeChange, onResend, onVerify, onClose }) {
  const refs = useRef([]);

  const setDigit = (i, raw) => {
    const digit = raw.replace(/\D/g, '').slice(-1);
    const next = code.split('');
    next[i] = digit;
    onCodeChange(next.join('').slice(0, LENGTH));
    if (digit && i < LENGTH - 1) refs.current[i + 1]?.focus();
  };

  const onKeyDown = (i, e) => {
    if (e.key === 'Backspace' && !code[i] && i > 0) refs.current[i - 1]?.focus();
    if (e.key === 'Escape') onClose();
  };

  return (
    <div className="kyc__overlay" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="kyc__modal kyc__modal--otp" role="dialog" aria-modal="true" aria-labelledby="kyc-otp-title">
        <h2 id="kyc-otp-title" className="kyc__modal-title">Verify BVN</h2>
        <p className="kyc__modal-text">We’ve sent a code to ********{phoneTail}</p>

        <div className="kyc__otp" role="group" aria-label="Verification code">
          {Array.from({ length: LENGTH }).map((_, i) => (
            <input
              key={i}
              ref={(el) => (refs.current[i] = el)}
              className="kyc__otp-box"
              inputMode="numeric"
              autoComplete={i === 0 ? 'one-time-code' : 'off'}
              maxLength={1}
              aria-label={`Digit ${i + 1}`}
              value={code[i] || ''}
              onChange={(e) => setDigit(i, e.target.value)}
              onKeyDown={(e) => onKeyDown(i, e)}
              autoFocus={i === 0}
            />
          ))}
        </div>

        <p className="kyc__otp-resend">
          Didn’t get a code?{' '}
          <button type="button" className="kyc__link" onClick={onResend}>Click to resend.</button>
        </p>

        <button type="button" className="kyc__btn" onClick={onVerify} disabled={code.length < LENGTH}>
          Verify BVN phone number
        </button>
      </div>
    </div>
  );
}
