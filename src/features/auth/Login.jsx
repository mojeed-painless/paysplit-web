import { useState } from 'react';
import Modal from '../../components/ui/Modal.jsx';
import Field from '../../components/ui/Field.jsx';
import { EyeIcon } from '../../components/ui/Icons.jsx';
import { authApi } from '../../api/auth.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { getFriendlyErrorMessage } from '../../utils/errorMessages.js';
import { extractAuthToken, extractUser, validateEmail } from '../../utils/authHelpers.js';
import ForgotPassword from './ForgotPassword.jsx';
import './auth-feedback.css';
import './Login.css';

export default function AuthLogin({ onClose, onSubmit, onSwitch }) {
  const { saveToken, refreshUser } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [reveal, setReveal] = useState(false);
  const [remember, setRemember] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [forgotPassword, setForgotPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    const emailError = validateEmail(email);
    if (emailError) {
      setErrorMessage(emailError);
      return;
    }
    if (!password) {
      setErrorMessage('Password is required.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await authApi.login({ email, password, rememberMe: remember });
      const token = extractAuthToken(response);
      if (!token) {
        throw new Error('Login succeeded, but no access token was returned.');
      }

      saveToken(token, { remember });
      const user = await refreshUser();
      if (!user) {
        throw new Error('Your account could not be loaded. Please try signing in again.');
      }

      onSubmit(user || extractUser(response));
    } catch (error) {
      setErrorMessage(getFriendlyErrorMessage(error, 'Unable to sign in. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  };

  if (forgotPassword) {
    return (
      <ForgotPassword
        initialEmail={email}
        onClose={onClose}
        onBack={() => setForgotPassword(false)}
      />
    );
  }

  return (
    <Modal
      titleId="login-title"
      title="Welcome back!"
      subtitle="Please enter your details, to log in to your account"
      shift={31}
      onClose={onClose}
      footer={
        <>
          <button type="submit" form="login-form" className="modal__button" disabled={submitting}>
            {submitting ? 'Signing in…' : 'Confirm'}
          </button>
          <p className="modal__switch">
            Don’t have an account?
            <button type="button" className="modal__switch-link" onClick={onSwitch}>
              Create One
            </button>
          </p>
        </>
      }
    >
      <form id="login-form" className="auth-login" onSubmit={handleSubmit}>
        {errorMessage && <p className="auth-feedback auth-feedback--error" role="alert">{errorMessage}</p>}
        <Field
          label="Email"
          type="email"
          name="email"
          autoComplete="email"
          placeholder="Enter your email"
          value={email}
          onChange={setEmail}
        />
        <Field
          label="Password"
          type={reveal ? 'text' : 'password'}
          name="password"
          autoComplete="current-password"
          placeholder="******"
          value={password}
          onChange={setPassword}
          trailing={
            <button
              type="button"
              aria-label={reveal ? 'Hide password' : 'Show password'}
              aria-pressed={reveal}
              onClick={() => setReveal((v) => !v)}
            >
              <EyeIcon size={24} />
            </button>
          }
        />

        <div className="auth-login__row">
          <label className="auth-login__remember">
            <input
              className="auth-login__checkbox"
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
            />
            <span className="auth-login__remember-text">Remember for 30 days</span>
          </label>
          <button
            type="button"
            className="auth-login__forgot"
            onClick={() => setForgotPassword(true)}
          >
            Forgot password
          </button>
        </div>
      </form>

    </Modal>
  );
}
