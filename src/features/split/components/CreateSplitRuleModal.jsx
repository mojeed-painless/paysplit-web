import { useEffect, useState } from 'react';
import { ChevronDown, Users, Wallet } from 'lucide-react';
import { beneficiariesApi } from '../../../api/beneficiaries.js';
import { walletsApi } from '../../../api/wallets.js';
import { getFriendlyErrorMessage } from '../../../utils/errorMessages.js';
import { getCollection, normalizeBeneficiary, normalizeWallet } from '../../wallet/destinationHelpers.js';
import Modal, { Field } from '../../wallet/components/Modal.jsx';
import SegmentedControl from '../../wallet/components/SegmentedControl.jsx';
import './CreateSplitRuleModal.css';

const TYPES = [
  { value: 'wallet', title: 'Move to Wallet', desc: 'Internal budget, savings account', Icon: Wallet },
  { value: 'beneficiary', title: 'Send to Beneficiary', desc: 'External bank payout', Icon: Users },
];

function getValueError(method, value) {
  const cleaned = String(value).trim().replace(/[₦,%\s,]/g, '');
  const number = Number(cleaned);
  const decimalPlaces = cleaned.split('.')[1]?.length ?? 0;
  if (!Number.isFinite(number) || number <= 0 || decimalPlaces > 2) {
    return method === 'percentage'
      ? 'Enter a percentage with up to 2 decimal places.'
      : 'Enter a valid Naira amount with up to 2 decimal places.';
  }
  if (method === 'percentage' && number > 100) {
    return 'Percentage must be 100 or less.';
  }
  return '';
}

export default function CreateSplitRuleModal({ rule = null, onClose, onSave }) {
  const [name, setName] = useState(rule?.name ?? '');
  const [priority, setPriority] = useState(String(rule?.priority ?? 10));
  const [type, setType] = useState(rule?.destinationType ?? 'wallet');
  const [destinationId, setDestinationId] = useState(
    rule?.destinationType === 'beneficiary' ? rule.beneficiaryId : rule?.walletId ?? '',
  );
  const [method, setMethod] = useState(
    rule?.methodKey === 'percentage' ? 'Percentage (%)' : 'Fix Amount (₦)',
  );
  const [value, setValue] = useState(rule?.rawValue ?? '');
  const [walletOptions, setWalletOptions] = useState([]);
  const [beneficiaryOptions, setBeneficiaryOptions] = useState([]);
  const [loadingDestinations, setLoadingDestinations] = useState(true);
  const [destinationError, setDestinationError] = useState('');
  const [reloadDestinations, setReloadDestinations] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoadingDestinations(true);
    setDestinationError('');

    Promise.all([
      walletsApi.list(),
      beneficiariesApi.list({ status: 'active' }),
    ])
      .then(([walletResponse, beneficiaryResponse]) => {
        const wallets = getCollection(walletResponse, ['wallets', 'items'], 'wallet')
          .map(normalizeWallet)
          .filter((wallet) => wallet.id)
          .map((wallet) => ({
            id: String(wallet.id),
            label: `${wallet.name} (current bal: ${wallet.balance})`,
            tone: wallet.tone,
          }));
        const beneficiaries = getCollection(
          beneficiaryResponse,
          ['beneficiaries', 'items'],
          'beneficiary',
        )
          .map(normalizeBeneficiary)
          .filter((beneficiary) => beneficiary.id)
          .map((beneficiary) => ({
            id: String(beneficiary.id),
            label: `${beneficiary.name} (${beneficiary.bank})`,
          }));
        if (active) {
          setWalletOptions(wallets);
          setBeneficiaryOptions(beneficiaries);
        }
      })
      .catch((loadError) => {
        if (active) {
          setDestinationError(getFriendlyErrorMessage(
            loadError,
            'Unable to load wallets and beneficiaries.',
          ));
        }
      })
      .finally(() => {
        if (active) setLoadingDestinations(false);
      });

    return () => {
      active = false;
    };
  }, [reloadDestinations]);

  const isWallet = type === 'wallet';
  const options = isWallet ? walletOptions : beneficiaryOptions;
  const methodKey = method.startsWith('Fix') ? 'fixed' : 'percentage';
  const isEditing = Boolean(rule);

  const handleSave = async () => {
    setError('');
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError('Enter a rule name.');
      return;
    }
    if (trimmedName.length > 80) {
      setError('Rule name must be 80 characters or fewer.');
      return;
    }
    const parsedPriority = Number(priority);
    if (!Number.isInteger(parsedPriority) || parsedPriority < 1 || parsedPriority > 100) {
      setError('Priority must be a whole number between 1 and 100.');
      return;
    }
    if (!destinationId) {
      setError(`Select a ${type} for this rule.`);
      return;
    }
    const valueError = getValueError(methodKey, value);
    if (valueError) {
      setError(valueError);
      return;
    }

    const rawValue = String(value).trim().replace(/[₦,%\s,]/g, '');
    const payload = {
      name: trimmedName,
      priority: parsedPriority,
      destinationType: type,
      walletId: isWallet ? destinationId : undefined,
      beneficiaryId: isWallet ? undefined : destinationId,
      method: methodKey,
      rawValue,
    };

    setSaving(true);
    try {
      await onSave(payload);
      onClose();
    } catch (saveError) {
      setError(getFriendlyErrorMessage(saveError, 'Unable to save this split rule.'));
    } finally {
      setSaving(false);
    }
  };

  const hasSelectedOption = options.some((option) => option.id === destinationId);
  const selectedOption = options.find((option) => option.id === destinationId);

  return (
    <Modal
      title={isEditing ? 'Edit Split Rule' : 'Create Split Rule'}
      subtitle="Configure how incoming funds are automatically distributed."
      hideClose
      footerLayout="single"
      onClose={onClose}
      footer={(
        <button
          type="button"
          className="btn btn--primary btn--lg"
          onClick={handleSave}
          disabled={saving || loadingDestinations || Boolean(destinationError)}
        >
          {saving ? 'Saving…' : isEditing ? 'Save Changes' : 'Activate Split Rule'}
        </button>
      )}
    >
      <Field label="Rule Name *" htmlFor="rule-name">
        <div className="field__control">
          <input
            id="rule-name"
            className="field__input"
            placeholder="e.g Payment for gbese"
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={80}
            required
          />
        </div>
      </Field>
      <Field label="Priority" htmlFor="rule-priority">
        <div className="field__control">
          <select
            id="rule-priority"
            className="field__select"
            value={priority}
            onChange={(event) => setPriority(event.target.value)}
          >
            {Array.from({ length: 100 }, (_, index) => index + 1).map((number) => (
              <option key={number}>{number}</option>
            ))}
          </select>
          <ChevronDown className="field__chevron" size={22} aria-hidden="true" />
        </div>
      </Field>

      <fieldset className="field field--full split-type">
        <legend className="field__label">Destination Type *</legend>
        <div className="split-type__options">
          {TYPES.map(({ value: optionValue, title, desc, Icon }) => (
            <label
              key={optionValue}
              className={`dest-card${type === optionValue ? ' dest-card--selected' : ''}`}
            >
              <input
                type="radio"
                name="destination-type"
                className="sr-only"
                value={optionValue}
                checked={type === optionValue}
                onChange={() => {
                  setType(optionValue);
                  setDestinationId('');
                }}
              />
              <span className="dest-card__icon">
                <Icon
                  size={20}
                  fill={optionValue === 'wallet' ? 'currentColor' : 'none'}
                  aria-hidden="true"
                />
              </span>
              <span className="dest-card__text">
                <span className="dest-card__title">{title}</span>
                <span className="dest-card__desc">{desc}</span>
              </span>
              <span className="dest-card__radio" aria-hidden="true" />
            </label>
          ))}
        </div>
      </fieldset>

      <Field
        label={isWallet ? 'Select Wallet *' : 'Select Beneficiary *'}
        htmlFor="rule-destination"
        className="field--full"
      >
        <div className="field__control">
          {isWallet && selectedOption && (
            <span
              className={`field__dot split-destination__dot split-destination__dot--${selectedOption.tone}`}
              aria-hidden="true"
            />
          )}
          <select
            id="rule-destination"
            className={`field__select split-select${isWallet && selectedOption ? ' field__select--with-dot' : ''}`}
            value={destinationId}
            onChange={(event) => setDestinationId(event.target.value)}
            disabled={loadingDestinations || Boolean(destinationError)}
          >
            <option value="">
              {loadingDestinations ? 'Loading destinations…' : `Select a ${type}`}
            </option>
            {destinationId && !hasSelectedOption && (
              <option value={destinationId} disabled>Selected destination unavailable</option>
            )}
            {options.map((option) => (
              <option key={option.id} value={option.id}>{option.label}</option>
            ))}
          </select>
          <ChevronDown className="field__chevron" size={22} aria-hidden="true" />
        </div>
        {loadingDestinations && (
          <span className="field__hint" role="status">Loading wallets and beneficiaries…</span>
        )}
        {destinationError && (
          <span className="field__error" role="alert">
            {destinationError}{' '}
            <button
              type="button"
              className="breadcrumb__link"
              onClick={() => setReloadDestinations((current) => current + 1)}
            >
              Retry
            </button>
          </span>
        )}
      </Field>

      <div className="field field--full">
        <span className="field__label" id="method-label">Allocation Method &amp; Value *</span>
        <div className="split-method">
          <SegmentedControl
            label="Allocation method"
            options={['Fix Amount (₦)', 'Percentage (%)']}
            value={method}
            onChange={setMethod}
          />
        </div>
        <div className="field__control">
          <input
            className="field__input"
            aria-labelledby="method-label"
            inputMode="decimal"
            placeholder={methodKey === 'fixed' ? 'e.g ₦30,000' : 'e.g 20%'}
            value={value}
            onChange={(event) => setValue(event.target.value)}
          />
        </div>
      </div>

      {error && <p className="field--full split-rule-modal__error" role="alert">{error}</p>}
    </Modal>
  );
}
