import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Wallet, Users } from 'lucide-react';
import { beneficiariesApi } from '../../../../api/beneficiaries.js';
import { categoriesApi } from '../../../../api/categories.js';
import { setupApi } from '../../../../api/setup.js';
import { splitRulesApi } from '../../../../api/splitRules.js';
import { walletsApi } from '../../../../api/wallets.js';
import { useAuth } from '../../../../context/AuthContext.jsx';
import { getFriendlyErrorMessage } from '../../../../utils/errorMessages.js';
import { formatNaira } from '../../../../utils/money.js';
import { DEFAULT_ACCENT_COLORS, normalizeAccentColors } from '../accentColorOptions.js';
import Stepper from './Stepper.jsx';
import { Field, TextInput, Select } from './Field.jsx';
import '../setup-checklist.css';

const ordinal = (n) => `${n}${[, 'st', 'nd', 'rd'][(n % 100 >> 3) ^ 1 && n % 10] || 'th'}`;
const COLOR_SWATCHES = {
  green: '#12b52b',
  orange: '#f79009',
  purple: '#7a5af8',
  blue: '#33a6f8',
  red: '#f04438',
  yellow: '#fdb022',
  teal: '#0e9384',
  pink: '#ee46bc',
};
const ERROR_MESSAGES = {
  WALLET_NAME_TAKEN: 'A wallet with that name already exists.',
  INVALID_CATEGORY: 'Choose a valid category and try again.',
  ACCOUNT_NOT_FOUND: 'We could not find an account with those details.',
  UNKNOWN_BANK: 'Choose a valid bank and try again.',
  BANK_LOOKUP_UNAVAILABLE: 'Bank account lookup is temporarily unavailable. Please try again.',
  BENEFICIARY_EXISTS: 'This beneficiary has already been added.',
  DESTINATION_HAS_RULE: 'This destination already has a split rule.',
  ALLOCATION_EXCEEDS_SALARY: 'The split allocation exceeds your monthly salary.',
  DESTINATION_NOT_FOUND: 'Choose a valid wallet or beneficiary.',
  INVALID_RULE_VALUE: 'Enter a valid split value.',
};

const LOOKUP_REQUESTS = [
  { key: 'progress', label: 'setup progress', request: () => setupApi.getProgress() },
  { key: 'categories', label: 'categories', request: () => categoriesApi.list() },
  { key: 'colors', label: 'wallet accent colors', request: () => walletsApi.getAccentColors() },
  { key: 'banks', label: 'banks', request: () => beneficiariesApi.getBanks() },
  { key: 'wallets', label: 'wallets', request: () => walletsApi.list() },
  { key: 'beneficiaries', label: 'beneficiaries', request: () => beneficiariesApi.list() },
];

function unwrap(response) {
  return response?.data ?? response;
}

function getCollection(response, keys, label) {
  const payload = unwrap(response);
  const candidates = [payload, payload?.data, payload?.result];
  for (const candidate of candidates) {
    if (Array.isArray(candidate)) {
      return candidate;
    }
    const collection = keys.map((key) => candidate?.[key]).find(Array.isArray);
    if (collection) {
      return collection;
    }
  }
  throw new Error(`The server returned an invalid ${label} list.`);
}

function isComplete(step) {
  const value = step?.completed ?? step?.isCompleted ?? step?.done;
  if (value != null) {
    return value === true || ['true', 'yes', 'complete', 'completed', 'done']
      .includes(String(value).toLowerCase());
  }
  return ['complete', 'completed', 'done'].includes(String(step?.status || '').toLowerCase());
}

function completedValue(value) {
  if (typeof value === 'object' && value !== null) {
    return isComplete(value);
  }
  return value === true || ['true', 'yes', 'complete', 'completed', 'done']
    .includes(String(value).toLowerCase());
}

function getResumeStep(response) {
  const payload = unwrap(response);
  const progress =
    payload?.setupChecklist ??
    payload?.progress ??
    payload?.data?.setupChecklist ??
    payload?.data?.progress ??
    payload;
  const stages = [
    ['income', 'salary', 'source'],
    ['wallet'],
    ['beneficiar', 'recipient'],
    ['split', 'rule'],
  ];
  const steps = Array.isArray(progress?.steps) ? progress.steps : [];
  const completedNames = Array.isArray(progress?.completedSteps)
    ? progress.completedSteps.map((name) => String(name).toLowerCase())
    : [];
  const directStageKeys = [
    ['income', 'salaryIncome', 'incomeSource'],
    ['wallet', 'firstWallet'],
    ['beneficiary', 'recipient'],
    ['splitRule', 'rule'],
  ];
  const completion = stages.map((terms, index) => {
    const matched = steps.find((item) => {
      const name = `${item?.key || ''} ${item?.id || ''} ${item?.title || ''} ${item?.name || ''}`.toLowerCase();
      return terms.some((term) => name.includes(term));
    });
    if (matched) {
      return isComplete(matched);
    }

    const completedByName = completedNames.some((name) => terms.some((term) => name.includes(term)));
    if (completedByName) {
      return true;
    }

    const directKey = directStageKeys[index]?.find((key) => progress?.[key] != null);
    if (directKey) {
      return completedValue(progress[directKey]);
    }
    return null;
  });
  if (completion.some((value) => value !== null)) {
    const firstIncomplete = completion.findIndex((value) => value === false || value === null);
    return firstIncomplete < 0 ? 3 : firstIncomplete;
  }

  const currentStep = progress?.stepIndex ?? progress?.nextStep ?? progress?.currentStep ?? progress?.resumeAt;
  if (typeof currentStep === 'string') {
    const name = currentStep.toLowerCase();
    const stage = stages.findIndex((terms) => terms.some((term) => name.includes(term)));
    if (stage >= 0) {
      return stage;
    }
  }
  if (Number.isInteger(Number(currentStep))) {
    const numericStep = Number(currentStep);
    if (progress?.stepIndex != null && numericStep >= 0 && numericStep <= 3) {
      return numericStep;
    }
    if (numericStep >= 1 && numericStep <= 4) {
      return numericStep - 1;
    }
    if (numericStep === 0) {
      return 0;
    }
  }
  return 0;
}

function getEntity(response, key) {
  const payload = unwrap(response);
  return payload?.[key] ?? payload?.data?.[key] ?? payload?.result?.[key] ?? payload?.data ?? payload;
}

function getId(item, kind) {
  return item?.id ?? item?._id ?? item?.[`${kind}Id`] ?? '';
}

function getCategoryId(category) {
  return category?.id ?? category?._id ?? category?.categoryId ?? '';
}

function getBankCode(bank) {
  return bank?.code ?? bank?.bankCode ?? '';
}

function errorMessage(error, fallback) {
  return ERROR_MESSAGES[error?.code] || getFriendlyErrorMessage(error, fallback);
}

function getAccountName(response) {
  const payload = unwrap(response);
  const account = payload?.account ?? payload?.resolvedAccount ?? payload?.data?.account ?? {};
  return payload?.accountName ??
    payload?.name ??
    payload?.result?.accountName ??
    account?.accountName ??
    account?.name ??
    '';
}

export default function SetupWizard({ onComplete, onRefreshDashboard }) {
  const [step, setStep] = useState(0);
  const [income, setIncome] = useState({ employerName: '', monthlySalaryNaira: '', paydayDay: '28' });
  const [wallet, setWallet] = useState({
    name: '',
    categoryId: '',
    targetAmountNaira: '',
    noTarget: false,
    accentColor: 'green',
  });
  const [beneficiary, setBeneficiary] = useState({
    bankCode: '',
    accountNumber: '',
    categoryId: '',
    narration: '',
  });
  const [rule, setRule] = useState({
    name: '',
    priority: '10',
    destinationType: 'wallet',
    walletId: '',
    beneficiaryId: '',
    method: 'fixed',
    rawValue: '',
  });
  const [categories, setCategories] = useState([]);
  const [accentColors, setAccentColors] = useState(DEFAULT_ACCENT_COLORS);
  const [banks, setBanks] = useState([]);
  const [wallets, setWallets] = useState([]);
  const [beneficiaries, setBeneficiaries] = useState([]);
  const [loadedLookups, setLoadedLookups] = useState({});
  const [lookupErrors, setLookupErrors] = useState([]);
  const [lookupsLoading, setLookupsLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [resolvedAccountName, setResolvedAccountName] = useState('');
  const [resolveError, setResolveError] = useState('');
  const [resolvingAccount, setResolvingAccount] = useState(false);
  const { refreshUser, updateOnboarding } = useAuth();
  const next = () => setStep((s) => Math.min(s + 1, 3));
  const back = () => setStep((s) => Math.max(s - 1, 0));

  const loadLookups = useCallback(async () => {
    setLookupsLoading(true);
    setLookupErrors([]);
    setError('');
    const results = await Promise.allSettled(LOOKUP_REQUESTS.map(({ request }) => request()));
    const failures = [];
    const loaded = {};
    const apply = (index, setter, parser) => {
      const result = results[index];
      const { key, label } = LOOKUP_REQUESTS[index];
      if (result.status === 'rejected') {
        failures.push(`${label}: ${errorMessage(result.reason, `Unable to load ${label}.`)}`);
        loaded[key] = false;
        return;
      }
      try {
        setter(parser(result.value));
        loaded[key] = true;
      } catch (parseError) {
        failures.push(`${label}: ${parseError.message}`);
        loaded[key] = false;
      }
    };

    apply(0, (response) => {
      setStep(getResumeStep(response));
    }, (response) => response);
    apply(1, setCategories, (response) => getCollection(response, ['categories', 'items'], 'category'));
    apply(2, (colors) => {
      setAccentColors(colors);
      setWallet((current) => ({
        ...current,
        accentColor: colors.includes(current.accentColor) ? current.accentColor : colors[0],
      }));
    }, normalizeAccentColors);
    apply(3, setBanks, (response) => getCollection(response, ['banks', 'items'], 'bank'));
    apply(4, setWallets, (response) => getCollection(response, ['wallets', 'items'], 'wallet'));
    apply(5, setBeneficiaries, (response) => getCollection(response, ['beneficiaries', 'items'], 'beneficiary'));
    setLoadedLookups(loaded);
    setLookupErrors(failures);
    setLookupsLoading(false);
  }, []);

  useEffect(() => {
    loadLookups();
  }, [loadLookups]);

  useEffect(() => {
    let active = true;
    setResolvedAccountName('');
    setResolveError('');
    if (!beneficiary.bankCode || !/^\d{10}$/.test(beneficiary.accountNumber)) {
      setResolvingAccount(false);
      return undefined;
    }

    setResolvingAccount(true);
    beneficiariesApi.resolveAccount({
      bankCode: beneficiary.bankCode,
      accountNumber: beneficiary.accountNumber,
    })
      .then((response) => {
        const accountName = getAccountName(response);
        if (!accountName) {
          throw new Error('The bank lookup did not return an account name.');
        }
        if (active) {
          setResolvedAccountName(String(accountName));
        }
      })
      .catch((lookupError) => {
        if (active) {
          setResolveError(errorMessage(lookupError, 'Unable to verify this bank account.'));
        }
      })
      .finally(() => {
        if (active) {
          setResolvingAccount(false);
        }
      });

    return () => {
      active = false;
    };
  }, [beneficiary.accountNumber, beneficiary.bankCode]);

  const refreshProgress = async () => {
    try {
      await onRefreshDashboard?.();
    } catch (progressError) {
      setError(`Your changes were saved, but setup progress could not be refreshed. ${errorMessage(progressError, 'Please retry later.')}`);
    }
  };

  const stepReady = !lookupsLoading && Boolean(
    loadedLookups.progress &&
    (step === 0 ||
      (step === 1 && loadedLookups.categories) ||
      (step === 2 && loadedLookups.categories && loadedLookups.banks) ||
      (step === 3 && loadedLookups.wallets && loadedLookups.beneficiaries))
  );
  const actionLabel = saving
    ? ['Saving…', 'Creating wallet…', 'Creating beneficiary…', 'Creating split rule…'][step]
    : step === 2
      ? 'Create Beneficiary'
      : 'Next';

  const handleIncomeNext = async () => {
    setError('');
    if (!income.employerName.trim()) {
      setError('Enter your employer name.');
      return;
    }
    if (!Number.isFinite(Number(income.monthlySalaryNaira)) || Number(income.monthlySalaryNaira) <= 0) {
      setError('Enter a valid monthly salary amount.');
      return;
    }
    const paydayDay = Number(income.paydayDay);
    if (!Number.isInteger(paydayDay) || paydayDay < 1 || paydayDay > 31) {
      setError('Choose a payday between 1 and 31.');
      return;
    }

    setSaving(true);
    try {
      await setupApi.upsertIncome({ ...income, paydayDay });
      setStep(1);
      await refreshProgress();
    } catch (saveError) {
      setError(errorMessage(saveError, 'Unable to save your salary details.'));
    } finally {
      setSaving(false);
    }
  };

  const handleWalletNext = async () => {
    setError('');
    if (!wallet.name.trim()) {
      setError('Enter a wallet name.');
      return;
    }
    if (!wallet.categoryId || !accentColors.includes(wallet.accentColor)) {
      setError('Choose a category and accent color.');
      return;
    }
    if (!wallet.noTarget && (!Number.isFinite(Number(wallet.targetAmountNaira)) || Number(wallet.targetAmountNaira) <= 0)) {
      setError('Enter a valid target amount or select No Targeted Amount.');
      return;
    }

    setSaving(true);
    try {
      const response = await walletsApi.create(wallet);
      const createdWallet = getEntity(response, 'wallet');
      const createdWalletId = getId(createdWallet, 'wallet');
      if (createdWalletId) {
        setWallets((current) => [
          ...current.filter((item) => getId(item, 'wallet') !== createdWalletId),
          createdWallet,
        ]);
        setLoadedLookups((current) => ({ ...current, wallets: true }));
      }
      setStep(2);
      await refreshProgress();
      try {
        const refreshed = getCollection(await walletsApi.list(), ['wallets', 'items'], 'wallet');
        setLoadedLookups((current) => ({ ...current, wallets: true }));
        setWallets((current) => {
          const byId = new Map(current.map((item) => [getId(item, 'wallet'), item]));
          refreshed.forEach((item) => byId.set(getId(item, 'wallet'), item));
          return [...byId.values()].filter((item) => getId(item, 'wallet'));
        });
      } catch (refreshError) {
        setError(`Wallet created, but the wallet list could not be refreshed. ${errorMessage(refreshError, 'Please retry later.')}`);
      }
    } catch (saveError) {
      setError(errorMessage(saveError, 'Unable to create the wallet.'));
    } finally {
      setSaving(false);
    }
  };

  const handleBeneficiaryNext = async () => {
    setError('');
    if (!beneficiary.bankCode || !/^\d{10}$/.test(beneficiary.accountNumber) || !beneficiary.categoryId) {
      setError('Enter a valid bank account, select a category, and verify the account name.');
      return;
    }
    if (resolvingAccount) {
      setError('Wait for the bank account lookup to finish.');
      return;
    }
    if (!resolvedAccountName) {
      setError(resolveError || 'Verify the bank account before continuing.');
      return;
    }

    setSaving(true);
    try {
      const response = await beneficiariesApi.create(beneficiary);
      const createdBeneficiary = getEntity(response, 'beneficiary');
      const createdBeneficiaryId = getId(createdBeneficiary, 'beneficiary');
      if (createdBeneficiaryId) {
        setBeneficiaries((current) => [
          ...current.filter((item) => getId(item, 'beneficiary') !== createdBeneficiaryId),
          createdBeneficiary,
        ]);
        setLoadedLookups((current) => ({ ...current, beneficiaries: true }));
      }
      setStep(3);
      await refreshProgress();
      try {
        const refreshed = getCollection(
          await beneficiariesApi.list(),
          ['beneficiaries', 'items'],
          'beneficiary'
        );
        setLoadedLookups((current) => ({ ...current, beneficiaries: true }));
        setBeneficiaries((current) => {
          const byId = new Map(current.map((item) => [getId(item, 'beneficiary'), item]));
          refreshed.forEach((item) => byId.set(getId(item, 'beneficiary'), item));
          return [...byId.values()].filter((item) => getId(item, 'beneficiary'));
        });
      } catch (refreshError) {
        setError(`Beneficiary created, but the list could not be refreshed. ${errorMessage(refreshError, 'Please retry later.')}`);
      }
    } catch (saveError) {
      setError(errorMessage(saveError, 'Unable to create the beneficiary.'));
    } finally {
      setSaving(false);
    }
  };

  const handleFinish = async () => {
    setError('');
    if (!rule.name.trim() || rule.name.trim().length > 80) {
      setError('Enter a rule name up to 80 characters.');
      return;
    }
    const priority = Number(rule.priority);
    if (!Number.isInteger(priority) || priority < 1 || priority > 100) {
      setError('Priority must be a whole number between 1 and 100.');
      return;
    }
    if (
      (rule.destinationType === 'wallet' && !rule.walletId) ||
      (rule.destinationType === 'beneficiary' && !rule.beneficiaryId)
    ) {
      setError(`Select a ${rule.destinationType} for this rule.`);
      return;
    }
    const rawValue = Number(rule.rawValue);
    if (!Number.isFinite(rawValue) || rawValue <= 0 ||
      (rule.method === 'percentage' && (rawValue < 0.01 || rawValue > 100))) {
      setError(rule.method === 'percentage'
        ? 'Enter a percentage between 0.01 and 100.'
        : 'Enter a valid allocation amount.');
      return;
    }

    setSaving(true);
    try {
      const response = await splitRulesApi.create({
        ...rule,
        priority,
        rawValue,
      });
      const result = unwrap(response);
      const refreshTasks = [
        refreshUser(),
        onRefreshDashboard?.(),
      ];
      await Promise.allSettled(refreshTasks);
      const onboarding = result?.onboarding ?? result?.data?.onboarding ?? result?.result?.onboarding;
      if (onboarding) {
        updateOnboarding(onboarding);
      }
      setSaving(false);
      onComplete();
    } catch (saveError) {
      setError(errorMessage(saveError, 'Unable to complete setup.'));
      setSaving(false);
    }
  };

  const handleNext = [handleIncomeNext, handleWalletNext, handleBeneficiaryNext, handleFinish][step];

  return (
    <div className="setup-checklist">
      <section className="wizard" aria-labelledby="wizard-title">
      <header className="wizard__header">
        <h2 id="wizard-title" className="wizard__title">Configure your Salary Partitions</h2>
        <p className="wizard__subtitle">Complete 4 steps to activate automated payroll distribution.</p>
        <Stepper
          current={step}
          onStepClick={setStep}
          locked={lookupsLoading || saving}
        />
      </header>

      <form className="wizard__form" onSubmit={(e) => e.preventDefault()}>
        {lookupsLoading && (
          <p className="wizard__status" role="status">Loading setup data…</p>
        )}
        {lookupErrors.length > 0 && (
          <div className="wizard__lookup-error" role="alert">
            <p className="wizard__feedback">{lookupErrors.join(' ')}</p>
            <button
              type="button"
              className="btn btn--outline"
              onClick={loadLookups}
              disabled={lookupsLoading || saving}
            >
              Retry loading setup data
            </button>
          </div>
        )}
        {error && <p className="wizard__feedback" role="alert">{error}</p>}
        <div className="wizard__body">
          {step === 0 && (
            <>
              <h3 className="wizard__section">Salary Income Source</h3>
              <Field label="Employer">
                <TextInput
                  value={income.employerName}
                  onChange={(event) => setIncome({ ...income, employerName: event.target.value })}
                  placeholder="Talent Nation"
                  autoComplete="organization"
                />
              </Field>
              <div className="wizard__row">
                <Field label="Monthly Salary Amount">
                  <TextInput
                    type="number"
                    step="any"
                    value={income.monthlySalaryNaira}
                    onChange={(event) => setIncome({ ...income, monthlySalaryNaira: event.target.value })}
                    placeholder="₦850,000"
                    inputMode="decimal"
                  />
                </Field>
                <Field label="Expected Payday Day of Month">
                  <Select
                    value={income.paydayDay}
                    onChange={(event) => setIncome({ ...income, paydayDay: event.target.value })}
                  >
                    {Array.from({ length: 31 }, (_, i) => <option key={i + 1} value={i + 1}>{ordinal(i + 1)}</option>)}
                  </Select>
                </Field>
              </div>
            </>
          )}

          {step === 1 && (
            <>
              <h3 className="wizard__section">Create First Wallet</h3>
              <div className="wizard__row">
                <Field label="Wallet Name *">
                  <TextInput
                    value={wallet.name}
                    onChange={(event) => setWallet({ ...wallet, name: event.target.value })}
                    placeholder="e.g Children school fees"
                  />
                </Field>
                <Field label="Select Category">
                  <Select
                    value={wallet.categoryId}
                    onChange={(event) => setWallet({ ...wallet, categoryId: event.target.value })}
                  >
                    <option value="" disabled>Select a category</option>
                    {categories.map((category) => (
                      <option key={getCategoryId(category)} value={getCategoryId(category)}>{category.name}</option>
                    ))}
                  </Select>
                </Field>
              </div>
              <div className="wizard__row">
                <div>
                  <Field label="Budget Target Amount (₦)">
                    <TextInput
                      type="number"
                      step="any"
                      value={wallet.targetAmountNaira}
                      onChange={(event) => setWallet({ ...wallet, targetAmountNaira: event.target.value })}
                      placeholder="e.g ₦1,500,000"
                      inputMode="decimal"
                      disabled={wallet.noTarget}
                    />
                  </Field>
                  <label className="checkbox">
                    <input
                      type="checkbox"
                      className="checkbox__input"
                      checked={wallet.noTarget}
                      onChange={(event) => setWallet({
                        ...wallet,
                        noTarget: event.target.checked,
                        targetAmountNaira: event.target.checked ? '' : wallet.targetAmountNaira,
                      })}
                    />
                    <span className="checkbox__text">No Targeted Amount</span>
                  </label>
                </div>
                <Field label="Accent Color">
                  <span className="select select--color">
                    <span className="select__swatch" style={{ background: COLOR_SWATCHES[wallet.accentColor] }} />
                    <select
                      className="field__control select__native"
                      value={wallet.accentColor}
                      onChange={(event) => setWallet({ ...wallet, accentColor: event.target.value })}
                    >
                      {accentColors.map((accentColor) => (
                        <option key={accentColor} value={accentColor}>
                          {accentColor.charAt(0).toUpperCase() + accentColor.slice(1)}
                        </option>
                      ))}
                    </select>
                    <Select.Icon />
                  </span>
                </Field>
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <h3 className="wizard__section">Create First Recipient/Beneficiary</h3>
              <div className="wizard__card">
                <Field label="Bank Name *">
                  <Select
                    value={beneficiary.bankCode}
                    onChange={(event) => {
                      setBeneficiary({ ...beneficiary, bankCode: event.target.value });
                      setResolvedAccountName('');
                      setResolveError('');
                    }}
                  >
                    <option value="" disabled>Select a bank</option>
                    {banks.map((bank) => (
                      <option key={getBankCode(bank)} value={getBankCode(bank)}>{bank.name}</option>
                    ))}
                  </Select>
                </Field>
                <div className="wizard__row">
                  <div>
                    <Field label="Account  Number (10 Digits)">
                      <TextInput
                        value={beneficiary.accountNumber}
                        placeholder="e.g 1234567898"
                        inputMode="numeric"
                        maxLength={10}
                        onChange={(event) => {
                          const accountNumber = event.target.value.replace(/\D/g, '').slice(0, 10);
                          setBeneficiary({ ...beneficiary, accountNumber });
                          setResolvedAccountName('');
                          setResolveError('');
                        }}
                      />
                    </Field>
                    {resolvingAccount && (
                      <p className="wizard__status" role="status">Looking up account name…</p>
                    )}
                    {resolvedAccountName && (
                      <p className="verified">
                        <span>{resolvedAccountName}</span>
                        <CheckCircle2 size={20} fill="var(--color-success)" stroke="#fff" />
                      </p>
                    )}
                    {resolveError && (
                      <p className="wizard__feedback" role="alert">{resolveError}</p>
                    )}
                  </div>
                  <Field label="Select Category">
                    <Select
                      value={beneficiary.categoryId}
                      onChange={(event) => setBeneficiary({
                        ...beneficiary,
                        categoryId: event.target.value,
                      })}
                    >
                      <option value="" disabled>Select a category</option>
                      {categories.map((category) => (
                        <option key={getCategoryId(category)} value={getCategoryId(category)}>{category.name}</option>
                      ))}
                    </Select>
                  </Field>
                </div>
                <Field label="Payment Narration / Reference Note (optional)">
                  <TextInput
                    value={beneficiary.narration}
                    onChange={(event) => setBeneficiary({
                      ...beneficiary,
                      narration: event.target.value,
                    })}
                    placeholder="e.g., payment for rent"
                  />
                </Field>
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <h3 className="wizard__section">Create First Split Rule</h3>
              <div className="wizard__row">
                <Field label="Rule Name *">
                  <TextInput
                    value={rule.name}
                    onChange={(event) => setRule({ ...rule, name: event.target.value })}
                    placeholder="e.g Payment for gbese"
                    maxLength={80}
                  />
                </Field>
                <Field label="Priority">
                  <Select
                    value={rule.priority}
                    onChange={(event) => setRule({ ...rule, priority: event.target.value })}
                  >
                    {Array.from({ length: 100 }, (_, index) => index + 1).map((priority) => (
                      <option key={priority} value={priority}>{priority}</option>
                    ))}
                  </Select>
                </Field>
              </div>
              <fieldset className="wizard__fieldset">
                <legend className="field__label">Destination Type *</legend>
                <div className="wizard__row">
                  {[
                    { id: 'wallet', icon: Wallet, title: 'Move to Wallet', desc: 'Internal budget, savings acco…' },
                    { id: 'beneficiary', icon: Users, title: 'Send to Beneficiary', desc: 'External bank payout' },
                  ].map(({ id, icon: Icon, title, desc }) => (
                    <label key={id} className={`radio-card${rule.destinationType === id ? ' radio-card--selected' : ''}`}>
                      <input
                        type="radio"
                        name="dest"
                        className="radio-card__input"
                        checked={rule.destinationType === id}
                        onChange={() => setRule({ ...rule, destinationType: id })}
                      />
                      <span className="radio-card__icon"><Icon size={22} fill="currentColor" /></span>
                      <span className="radio-card__text"><span className="radio-card__title">{title}</span><span className="radio-card__desc">{desc}</span></span>
                      <span className="radio-card__dot" />
                    </label>
                  ))}
                </div>
              </fieldset>
              <Field label={rule.destinationType === 'wallet' ? 'Select Wallet *' : 'Select Beneficiary *'}>
                <Select
                  value={rule.destinationType === 'wallet' ? rule.walletId : rule.beneficiaryId}
                  onChange={(event) => setRule({
                    ...rule,
                    [rule.destinationType === 'wallet' ? 'walletId' : 'beneficiaryId']: event.target.value,
                  })}
                >
                  {rule.destinationType === 'wallet' ? (
                    <>
                      <option value="" disabled>Select a wallet</option>
                      {wallets.map((item) => (
                        <option key={getId(item, 'wallet')} value={getId(item, 'wallet')}>
                          {item.name || item.walletName} (current bal: {formatNaira(
                            item.balanceKobo ?? item.currentBalanceKobo ?? item.balance ?? item.currentBalance ?? 0
                          )})
                        </option>
                      ))}
                    </>
                  ) : (
                    <>
                      <option value="" disabled>Select a beneficiary</option>
                      {beneficiaries.map((item) => (
                        <option key={getId(item, 'beneficiary')} value={getId(item, 'beneficiary')}>
                          {item.accountName || item.name} — {item.bankName || item.bank?.name || item.bankCode} ({item.accountNumber || item.accountNo})
                        </option>
                      ))}
                    </>
                  )}
                </Select>
              </Field>
              <div className="wizard__alloc">
                <span className="field__label">Allocation Method &amp; Value *</span>
                <div className="segmented" role="tablist">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={rule.method === 'fixed'}
                    className={`segmented__btn${rule.method === 'fixed' ? ' segmented__btn--active' : ''}`}
                    onClick={() => setRule({ ...rule, method: 'fixed' })}
                  >
                    Fix Amount (₦)
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={rule.method === 'percentage'}
                    className={`segmented__btn${rule.method === 'percentage' ? ' segmented__btn--active' : ''}`}
                    onClick={() => setRule({ ...rule, method: 'percentage' })}
                  >
                    Percentage (%)
                  </button>
                </div>
                <TextInput
                  type="number"
                  step="any"
                  value={rule.rawValue}
                  onChange={(event) => setRule({ ...rule, rawValue: event.target.value })}
                  placeholder={rule.method === 'fixed' ? 'e.g ₦30,000' : 'e.g 10%'}
                  inputMode="decimal"
                  aria-label="Allocation value"
                />
              </div>
            </>
          )}
        </div>

        <footer className="wizard__footer">
          {step === 3 ? (
            <button
              type="button"
              className="btn btn--primary btn--block"
              onClick={handleFinish}
              disabled={!stepReady || saving}
            >
              {saving ? actionLabel : 'Complete Setup & Launch Dashboard'}
            </button>
          ) : (
            <div className="wizard__row wizard__row--buttons">
              <button
                type="button"
                className="btn btn--outline"
                onClick={() => {
                  setError('');
                  if (step === 0) {
                    next();
                  } else {
                    back();
                  }
                }}
                disabled={saving || (step === 0 && !stepReady)}
              >
                {step === 0 ? 'Skip' : 'Go Back'}
              </button>
              <button
                type="button"
                className="btn btn--primary"
                onClick={handleNext}
                disabled={!stepReady || saving || (step === 2 && (resolvingAccount || !resolvedAccountName))}
              >
                {saving ? actionLabel : step === 0 ? 'Next' : step === 1 ? 'Next' : actionLabel}
              </button>
            </div>
          )}
        </footer>
      </form>
      </section>
    </div>
  );
}
