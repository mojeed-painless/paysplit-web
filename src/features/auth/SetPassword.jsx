import { useState } from 'react';
import Modal from '../../components/ui/Modal.jsx';
import Field from '../../components/ui/Field.jsx';
import { authApi } from '../../api/auth.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { getFriendlyErrorMessage } from '../../utils/errorMessages.js';
import { extractAuthToken, extractUser, validatePassword } from '../../utils/authHelpers.js';
import './auth-feedback.css';
import './SetPassword.css';

export default function SetPassword({ setupToken, onClose, onComplete }) {
  const { saveToken, refreshUser } = useAuth();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMessage('');

    const passwordError = validatePassword(password);
    if (passwordError) {
      setErrorMessage(passwordError);
      return;
    }
    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match.');
      return;
    }
    if (!setupToken) {
      setErrorMessage('Your verification session has expired. Please verify your email again.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await authApi.setPassword(
        { password, confirmPassword },
        setupToken
      );
      const token = extractAuthToken(response);
      if (!token) {
        throw new Error('Password was set, but the server did not return an access token.');
      }

      saveToken(token, { remember: true });
      const user = await refreshUser();
      if (!user) {
        throw new Error('Your account was created, but could not be loaded. Please sign in.');
      }
      onComplete(user || extractUser(response));
    } catch (error) {
      setErrorMessage(getFriendlyErrorMessage(error, 'Failed to set your password.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      titleId="set-password-title"
      title="Set your password"
      subtitle="Choose a strong password to secure your PaySplit account."
      onClose={onClose}
      footer={
        <button type="submit" form="set-password-form" className="modal__button" disabled={submitting}>
          {submitting ? 'Setting password…' : 'Complete account setup'}
        </button>
      }
    >
      <form id="set-password-form" className="auth-password" onSubmit={handleSubmit}>
        {errorMessage && <p className="auth-feedback auth-feedback--error" role="alert">{errorMessage}</p>}
        <Field
          label="Password"
          type="password"
          name="password"
          autoComplete="new-password"
          placeholder="At least 8 characters"
          value={password}
          onChange={setPassword}
        />
        <Field
          label="Confirm password"
          type="password"
          name="confirmPassword"
          autoComplete="new-password"
          placeholder="Re-enter your password"
          value={confirmPassword}
          onChange={setConfirmPassword}
        />
        <p className="auth-password__hint">
          Use at least 8 characters with uppercase and lowercase letters, a number, and a special character.
        </p>
      </form>
    </Modal>
  );
}
