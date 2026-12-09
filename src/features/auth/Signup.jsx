import { useState } from 'react';
import Modal from '../../components/ui/Modal.jsx';
import Field from '../../components/ui/Field.jsx';
import { authApi } from '../../api/auth.js';
import { getFriendlyErrorMessage } from '../../utils/errorMessages.js';
import { validateEmail } from '../../utils/authHelpers.js';
import './auth-feedback.css';
import './Signup.css';

export default function AuthSignup({ onClose, onSubmit, onSwitch }) {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!firstName.trim()) {
      setErrorMessage('First name is required.');
      return;
    }
    if (!lastName.trim()) {
      setErrorMessage('Last name is required.');
      return;
    }
    const emailError = validateEmail(email);
    if (emailError) {
      setErrorMessage(emailError);
      return;
    }

    setSubmitting(true);
    try {
      await authApi.signup({ firstName, lastName, email });
      onSubmit({ firstName: firstName.trim(), lastName: lastName.trim(), email: email.trim() });
    } catch (error) {
      setErrorMessage(getFriendlyErrorMessage(error, 'Could not start account creation.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      titleId="signup-title"
      title="Create an account"
      subtitle="Enter your email to create account"
      shift={47}
      onClose={onClose}
      footer={
        <>
          <button type="submit" form="signup-form" className="modal__button" disabled={submitting}>
            {submitting ? 'Creating account…' : 'Confirm'}
          </button>
          <p className="modal__switch">
            Already have an account?
            <button type="button" className="modal__switch-link" onClick={onSwitch}>
              Sign in
            </button>
          </p>
        </>
      }
    >
      <form id="signup-form" className="auth-signup" onSubmit={handleSubmit}>
        {errorMessage && <p className="auth-feedback auth-feedback--error" role="alert">{errorMessage}</p>}
        <div className="auth-signup__names">
          <Field
            label="First Name"
            name="firstName"
            autoComplete="given-name"
            placeholder="Enter first name"
            value={firstName}
            onChange={setFirstName}
          />
          <Field
            label="Last Name"
            name="lastName"
            autoComplete="family-name"
            placeholder="Enter last name"
            value={lastName}
            onChange={setLastName}
          />
        </div>
        <Field
          label="Email address"
          type="email"
          name="email"
          autoComplete="email"
          placeholder="Enter your email"
          value={email}
          onChange={setEmail}
        />
      </form>
    </Modal>
  );
}
