import { useState } from 'react';
import Modal from '../../components/ui/Modal.jsx';
import Field from '../../components/ui/Field.jsx';
import { authApi } from '../../api/auth.js';
import { getFriendlyErrorMessage } from '../../utils/errorMessages.js';
import { validateEmail, validatePassword } from '../../utils/authHelpers.js';
import './auth-feedback.css';
import './ForgotPassword.css';

export default function ForgotPassword({ initialEmail = '', onClose, onBack }) {
  const [email, setEmail] = useState(initialEmail);
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [step, setStep] = useState('request');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [infoMessage, setInfoMessage] = useState('');

  const requestReset = async () => {
    const emailError = validateEmail(email);
    if (emailError) {
      setErrorMessage(emailError);
      return;
    }

    setSubmitting(true);
    setErrorMessage('');
    setInfoMessage('');
    try {
      await authApi.requestPasswordReset({ email });
      setStep('reset');
      setInfoMessage('If an account exists for this email, a reset code has been sent.');
    } catch (error) {
      setErrorMessage(getFriendlyErrorMessage(error, 'Unable to send a password reset code.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleRequestSubmit = async (event) => {
    event.preventDefault();
    await requestReset();
  };

  const handleResetSubmit = async (event) => {
    event.preventDefault();
    setErrorMessage('');
    setInfoMessage('');

    const emailError = validateEmail(email);
    if (emailError) {
      setErrorMessage(emailError);
      setStep('request');
      return;
    }
    if (!/^\d{6}$/.test(code.trim())) {
      setErrorMessage('Enter the 6-digit reset code sent to your email.');
      return;
    }
    const passwordError = validatePassword(password);
    if (passwordError) {
      setErrorMessage(passwordError);
      return;
    }
    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await authApi.confirmPasswordReset({
        email,
        code,
        password,
      });
      setStep('complete');
      setInfoMessage('Your password has been reset. You can now sign in.');
    } catch (error) {
      setErrorMessage(getFriendlyErrorMessage(error, 'Unable to reset your password.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    await requestReset();
  };

  const isComplete = step === 'complete';
  const isReset = step === 'reset';
  const title = isComplete
    ? 'Password reset complete'
    : isReset
      ? 'Create a new password'
      : 'Forgot password?';
  const subtitle = isComplete
    ? 'Your account is secure with your new password.'
    : isReset
      ? `Enter the reset code sent to ${email} and choose a new password.`
      : 'Enter the email address linked to your account and we’ll send a reset code.';
  const formId = isReset ? 'reset-password-form' : 'request-password-reset-form';
  const handleSubmit = isReset ? handleResetSubmit : handleRequestSubmit;

  return (
    <Modal
      titleId="forgot-password-title"
      title={title}
      subtitle={subtitle}
      shift={31}
      onClose={onClose}
      footer={isComplete ? (
        <button type="button" className="modal__button" onClick={onBack}>
          Back to sign in
        </button>
      ) : (
        <>
          <button type="submit" form={formId} className="modal__button" disabled={submitting}>
            {submitting
              ? (isReset ? 'Resetting password…' : 'Sending code…')
              : (isReset ? 'Reset password' : 'Send reset code')}
          </button>
          <p className="modal__switch">
            Remember your password?
            <button type="button" className="modal__switch-link" onClick={onBack}>
              Sign in
            </button>
          </p>
        </>
      )}
    >
      {infoMessage && <p className="auth-feedback auth-feedback--info" role="status">{infoMessage}</p>}
      {errorMessage && <p className="auth-feedback auth-feedback--error" role="alert">{errorMessage}</p>}

      {step === 'request' && (
        <form id={formId} className="forgot-password" onSubmit={handleSubmit}>
          <Field
            label="Email"
            type="email"
            name="email"
            autoComplete="email"
            placeholder="Enter your email"
            value={email}
            onChange={setEmail}
          />
        </form>
      )}

      {isReset && (
        <form id={formId} className="forgot-password" onSubmit={handleSubmit}>
          <Field
            label="Reset code"
            name="code"
            autoComplete="one-time-code"
            placeholder="Enter 6-digit code"
            value={code}
            onChange={(value) => setCode(value.replace(/\D/g, '').slice(0, 6))}
          />
          <Field
            label="New password"
            type="password"
            name="new-password"
            autoComplete="new-password"
            placeholder="At least 8 characters"
            value={password}
            onChange={setPassword}
          />
          <Field
            label="Confirm new password"
            type="password"
            name="confirm-password"
            autoComplete="new-password"
            placeholder="Re-enter your password"
            value={confirmPassword}
            onChange={setConfirmPassword}
          />
          <button
            type="button"
            className="forgot-password__resend"
            onClick={handleResend}
            disabled={submitting}
          >
            Resend reset code
          </button>
        </form>
      )}
    </Modal>
  );
}
