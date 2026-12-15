import { useEffect, useRef, useState } from 'react';
import { Activity, ArrowRight, ChevronDown, ChevronRight, Copy, Plane, Wallet, X } from 'lucide-react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { securityApi } from '../../api/security.js';
import { setupApi } from '../../api/setup.js';
import { salaryAccountApi } from '../../api/salaryAccount.js';
import { usersApi, validateProfileImageFile } from '../../api/users.js';
import { walletsApi } from '../../api/wallets.js';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import { fromKobo } from '../../utils/money.js';
import {
  formatTierLabel,
  getAccountIdentifier,
  getAccountTier,
} from '../../utils/accountHelpers.js';
import { normalizeWallet } from '../wallet/destinationHelpers.js';
import Toggle from './components/Toggle.jsx';
import {
  NOTIFICATION_CHANNEL_KEYS,
  NOTIFICATION_CHANNELS,
  NOTIFICATION_ITEMS,
  PAYDAYS,
} from './profileData.js';
import './ProfilePage.css';
import '../wallet/components/PageShell.css';
import '../wallet/wallet.css';

const ICONS = { plane: Plane, activity: Activity, wallet: Wallet };
const EMPTY_PREFERENCES = Object.fromEntries(
  Object.values(NOTIFICATION_CHANNEL_KEYS).map((channel) => [
    channel,
    Object.fromEntries(NOTIFICATION_ITEMS.map(({ key }) => [key, false])),
  ]),
);

function firstValue(...values) {
  return values.find((value) => value !== undefined && value !== null && value !== '');
}

function unwrap(response) {
  return response?.data ?? response;
}

function getObject(response, keys = []) {
  const payload = unwrap(response);
  const candidates = [
    payload?.profile,
    payload?.profileImage,
    payload?.preferences,
    payload?.notificationPreferences,
    payload?.income,
    payload?.account,
    payload?.salaryAccount,
    payload?.session,
    payload?.tokens,
    payload?.user,
    payload?.data?.profile,
    payload?.data?.profileImage,
    payload?.data?.preferences,
    payload?.data?.notificationPreferences,
    payload?.data?.income,
    payload?.data?.account,
    payload?.data?.salaryAccount,
    payload?.data?.session,
    payload?.data?.tokens,
    payload?.data?.user,
    payload?.result?.profile,
    payload?.result?.profileImage,
    payload?.result?.preferences,
    payload?.result?.user,
    payload?.data,
    payload?.result,
    payload,
  ];
  return candidates.reduce((best, candidate) => {
    if (!candidate || typeof candidate !== 'object') return best;
    const matchedKeys = keys.filter((key) => candidate[key] !== undefined).length;
    return matchedKeys > best.matchedKeys ? { candidate, matchedKeys } : best;
  }, { candidate: {}, matchedKeys: -1 }).candidate;
}

function getList(response, keys) {
  const payload = unwrap(response);
  const candidates = [payload, payload?.data, payload?.result];
  for (const candidate of candidates) {
    if (Array.isArray(candidate)) return candidate;
    for (const key of keys) {
      if (Array.isArray(candidate?.[key])) return candidate[key];
    }
  }
  return [];
}

function getErrorCode(error) {
  return error?.code || error?.details?.code || error?.details?.error?.code || '';
}

function getErrorMessage(error, fallback) {
  const code = getErrorCode(error);
  if (code === 'NAME_LOCKED') return 'Your name cannot be changed after identity verification.';
  if (code === 'INVALID_PHONE') return 'Enter a valid phone number, including its country code.';
  if (code === 'INVALID_CURRENT_PASSWORD') return 'The current password is incorrect.';
  if (code === 'PASSWORD_UNCHANGED') return 'Choose a new password that differs from your current password.';
  return error?.message || fallback;
}

function getMemberSince(user) {
  const dateValue = firstValue(user.memberSince, user.createdAt, user.createdOn, user.created_at);
  if (!dateValue) return '—';
  const date = new Date(dateValue);
  return Number.isNaN(date.getTime())
    ? String(dateValue)
    : new Intl.DateTimeFormat('en-NG', { month: 'long', year: 'numeric' }).format(date);
}

function getInitialForm(user, income = {}) {
  const onboarding = user.onboarding || {};
  const initialIncome = income.income || income.salary || income.incomeSource || income;
  const onboardingIncome = onboarding.income || onboarding.salary || onboarding.incomeSource || {};
  const salaryValue = firstValue(
    initialIncome.monthlySalaryNaira,
    user.monthlySalaryNaira,
    onboardingIncome.monthlySalaryNaira,
    onboarding.monthlySalaryNaira,
  );
  const salaryKobo = firstValue(
    initialIncome.monthlyAmount,
    initialIncome.salaryAmount,
    onboardingIncome.monthlyAmount,
    onboarding.monthlyAmount,
  );
  const rawPayday = String(firstValue(
    initialIncome.paydayDay,
    user.paydayDay,
    onboardingIncome.paydayDay,
    onboarding.paydayDay,
    '',
  ));
  const payday = PAYDAYS.find((day) => Number.parseInt(day, 10) === Number(rawPayday)) ||
    PAYDAYS[27];
  const rawPhone = String(firstValue(user.phoneNumber, user.phone, ''));
  const code = String(firstValue(user.phoneCountryCode, user.countryDialCode, '+234'));
  const phoneWithoutCode = rawPhone.startsWith(code) ? rawPhone.slice(code.length).trim() : rawPhone;
  const phone = code === '+234' && phoneWithoutCode.startsWith('0')
    ? phoneWithoutCode.slice(1)
    : phoneWithoutCode;

  return {
    first: user.firstName || '',
    last: user.lastName || '',
    email: user.email || '',
    code,
    phone,
    employer: firstValue(initialIncome.employerName, user.employerName, onboardingIncome.employerName, onboarding.employerName, ''),
    currency: 'NGN',
    salary: salaryValue !== undefined
      ? String(salaryValue)
      : salaryKobo !== undefined
        ? String(fromKobo(salaryKobo))
        : '',
    payday,
  };
}

function normalizePreferences(response) {
  const preferences = getObject(response, Object.values(NOTIFICATION_CHANNEL_KEYS));
  const normalized = Object.fromEntries(
    Object.entries(EMPTY_PREFERENCES).map(([channel, values]) => [channel, { ...values }]),
  );
  for (const channel of Object.values(NOTIFICATION_CHANNEL_KEYS)) {
    const channelData = preferences[channel] ||
      preferences.preferences?.[channel] ||
      preferences.notificationPreferences?.[channel] ||
      {};
    for (const { key } of NOTIFICATION_ITEMS) {
      if (typeof channelData[key] === 'boolean') normalized[channel][key] = channelData[key];
    }
  }
  return normalized;
}

function getWallets(response) {
  return getList(response, ['wallets', 'items']).map(normalizeWallet);
}

function getErrorResponseValue(response, keys) {
  const result = getObject(response, keys);
  const nested = result.auth || result.profile || result.user || result.session || result.tokens || result.data || {};
  return firstValue(...keys.map((key) => result[key]), ...keys.map((key) => nested[key]));
}

function copyTextFallback(text) {
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  try {
    textarea.focus();
    textarea.select();
    if (!document.execCommand('copy')) {
      throw new Error('The browser rejected the clipboard copy request.');
    }
  } finally {
    textarea.remove();
  }
}

async function copyTextToClipboard(text) {
  if (typeof globalThis.navigator?.clipboard?.writeText === 'function') {
    try {
      await globalThis.navigator.clipboard.writeText(text);
      return;
    } catch {
      copyTextFallback(text);
      return;
    }
  }
  copyTextFallback(text);
}

function isProfileNameLocked(profile) {
  const kycStatus = String(profile.kycStatus || profile.verificationStatus || '').toLowerCase();
  return Boolean(
    profile.namesLocked ||
    profile.nameLocked ||
    profile.isNameLocked ||
    profile.nameChangeLocked ||
    profile.isNameChangeLocked ||
    profile.nameChangeAllowed === false ||
    profile.permissions?.canChangeName === false ||
    profile.permissions?.nameChangeAllowed === false ||
    (Array.isArray(profile.lockedFields) &&
      profile.lockedFields.some((field) => ['firstName', 'lastName', 'name'].includes(field))) ||
    ['approved', 'verified', 'complete', 'completed'].includes(kycStatus),
  );
}

function FormField({ id, label, children, className = '' }) {
  return (
    <div className={`form-field ${className}`}>
      <label className="form-field__label" htmlFor={id}>{label}</label>
      {children}
    </div>
  );
}

function Select({ id, value, onChange, options }) {
  return (
    <div className="form-field__control">
      <select
        id={id}
        className="form-field__select"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        {options.map((option) => <option key={option}>{option}</option>)}
      </select>
      <ChevronDown className="form-field__chevron" size={22} aria-hidden="true" />
    </div>
  );
}

function Combo({ prefixId, prefix, onPrefix, prefixOptions, prefixWidth, children }) {
  return (
    <div className="combo">
      <div className="combo__prefix" style={{ width: prefixWidth }}>
        <select
          id={prefixId}
          aria-label="Prefix"
          className="combo__select"
          value={prefix}
          onChange={(event) => onPrefix(event.target.value)}
        >
          {prefixOptions.map((option) => <option key={option}>{option}</option>)}
        </select>
        <ChevronDown className="combo__chevron" size={16} aria-hidden="true" />
      </div>
      {children}
    </div>
  );
}

export default function ProfilePage() {
  const navigate = useNavigate();
  const { profileUser = {}, user = {} } = useOutletContext() || {};
  const { saveToken } = useAuth();
  const contextProfile = { ...user, ...profileUser };
  const [profile, setProfile] = useState(contextProfile);
  const [income, setIncome] = useState({});
  const [salaryAccount, setSalaryAccount] = useState({});
  const [wallets, setWallets] = useState([]);
  const [preferences, setPreferences] = useState(EMPTY_PREFERENCES);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [retryLoad, setRetryLoad] = useState(0);
  const [personalSaving, setPersonalSaving] = useState(false);
  const [incomeSaving, setIncomeSaving] = useState(false);
  const [photoSaving, setPhotoSaving] = useState(false);
  const [notificationPending, setNotificationPending] = useState('');
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [feedback, setFeedback] = useState({});
  const [nameLocked, setNameLocked] = useState(() => isProfileNameLocked(contextProfile));
  const photoInputRef = useRef(null);
  const photoFeedbackTimerRef = useRef(null);
  const copyFeedbackTimerRef = useRef(null);
  const passwordFeedbackTimerRef = useRef(null);
  const [photoError, setPhotoError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');
  useEffect(() => () => {
    if (photoFeedbackTimerRef.current) clearTimeout(photoFeedbackTimerRef.current);
  }, []);
  useEffect(() => () => {
    if (copyFeedbackTimerRef.current) clearTimeout(copyFeedbackTimerRef.current);
  }, []);
  useEffect(() => () => {
    if (passwordFeedbackTimerRef.current) clearTimeout(passwordFeedbackTimerRef.current);
  }, []);
  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setLoadError('');

    Promise.allSettled([
      usersApi.getProfile(),
      setupApi.getIncome(),
      salaryAccountApi.getSalaryAccount(),
      walletsApi.list(),
      usersApi.getNotificationPreferences(),
    ]).then((results) => {
      if (!active) return;
      const failures = [];

      if (results[0].status === 'fulfilled') {
        const profileResult = getObject(results[0].value, ['firstName', 'lastName', 'email', 'accountId', 'tier']);
        setProfile((current) => ({
          ...current,
          ...profileResult,
          accountId: getAccountIdentifier(
            results[0].value,
            profileResult.accountId ?? current.accountId,
          ),
          tier: getAccountTier(results[0].value, profileResult.tier ?? current.tier),
          profileImageUrl: firstValue(
            profileResult.profileImageUrl,
            profileResult.avatarUrl,
            profileResult.imageUrl,
            profileResult.profileImage?.url,
            current.profileImageUrl,
          ),
        }));
        setForm((current) => ({
          ...current,
          ...getInitialForm({ ...contextProfile, ...profileResult }, income),
        }));
        setNameLocked(isProfileNameLocked(profileResult));
      } else {
        failures.push(`Profile: ${results[0].reason?.message || 'Unable to load profile details.'}`);
      }

      if (results[1].status === 'fulfilled') {
        const incomeResult = getObject(results[1].value, ['employerName', 'monthlyAmount', 'paydayDay']);
        setIncome(incomeResult);
        setForm((current) => ({
          ...current,
          ...getInitialForm({ ...contextProfile, ...(results[0].status === 'fulfilled' ? getObject(results[0].value) : profile) }, incomeResult),
        }));
      } else {
        failures.push(`Income: ${results[1].reason?.message || 'Unable to load salary income.'}`);
      }

      if (results[2].status === 'fulfilled') {
        const accountResult = getObject(results[2].value, ['accountNumber', 'accountName', 'bankName', 'account']);
        setSalaryAccount(accountResult.account || accountResult.salaryAccount || accountResult);
      } else {
        failures.push(`Account details: ${results[2].reason?.message || 'Unable to load salary account.'}`);
      }

      if (results[3].status === 'fulfilled') {
        try {
          setWallets(getWallets(results[3].value));
        } catch (error) {
          failures.push(`Wallets: ${error.message || 'The server returned invalid wallet data.'}`);
        }
      } else {
        failures.push(`Wallets: ${results[3].reason?.message || 'Unable to load wallets.'}`);
      }

      if (results[4].status === 'fulfilled') {
        setPreferences(normalizePreferences(results[4].value));
      } else {
        failures.push(`Notifications: ${results[4].reason?.message || 'Unable to load notification settings.'}`);
      }

      setLoadError(failures.join(' '));
      setIsLoading(false);
    });

    return () => {
      active = false;
    };
  }, [retryLoad]);

  const fullName = profile.fullName ||
    [profile.firstName, profile.lastName].filter(Boolean).join(' ') ||
    profile.name ||
    '—';
  const salaryPrimaryAccount = salaryAccount.primaryAccount || salaryAccount.account || salaryAccount.accounts?.[0] || {};
  const firstFundingAccount = Array.isArray(profile.fundingAccounts) ? profile.fundingAccounts[0] : null;
  const accountNumber = salaryAccount.accountNumber ||
    salaryPrimaryAccount.accountNumber ||
    profile.accountNumber ||
    (typeof firstFundingAccount === 'string'
      ? firstFundingAccount
      : firstFundingAccount?.accountNumber) ||
    '—';
  const accountId = firstValue(profile.accountId, profile.userId, profile.id, '—');
  const [form, setForm] = useState(() => getInitialForm(profile));
  const [channel, setChannel] = useState(NOTIFICATION_CHANNELS[0]);
  const [copyFeedback, setCopyFeedback] = useState(null);
  const set = (key) => (value) => setForm((current) => ({ ...current, [key]: value }));
  const input = (key) => ({
    value: form[key],
    onChange: (event) => set(key)(event.target.value),
  });
  const setFeedbackMessage = (key, message, type = 'success') =>
    setFeedback((current) => ({ ...current, [key]: { message, type } }));
  const savePersonalDetails = async () => {
    setPersonalSaving(true);
    setFeedbackMessage('personal', '');
    try {
      const phoneNumber = `${form.code}${String(form.phone).replace(/\s/g, '')}`;
      const personalDetails = {
        phoneNumber,
      };
      if (!nameLocked) {
        personalDetails.firstName = form.first;
        personalDetails.lastName = form.last;
      }
      const response = await usersApi.updatePersonalDetails(personalDetails);
      const updatedProfile = getObject(response, ['firstName', 'lastName', 'phoneNumber']);
      setProfile((current) => ({
        ...current,
        ...updatedProfile,
        firstName: updatedProfile.firstName ?? form.first.trim(),
        lastName: updatedProfile.lastName ?? form.last.trim(),
        phoneNumber: updatedProfile.phoneNumber ?? phoneNumber,
        fullName: [updatedProfile.firstName ?? form.first.trim(), updatedProfile.lastName ?? form.last.trim()]
          .filter(Boolean)
          .join(' '),
      }));
      setForm((current) => ({
        ...current,
        first: updatedProfile.firstName ?? current.first.trim(),
        last: updatedProfile.lastName ?? current.last.trim(),
      }));
      setFeedbackMessage('personal', 'Personal details saved.');
    } catch (error) {
      if (getErrorCode(error) === 'NAME_LOCKED') setNameLocked(true);
      setFeedbackMessage(
        'personal',
        getErrorMessage(error, 'Unable to save personal details.'),
        'error',
      );
    } finally {
      setPersonalSaving(false);
    }
  };
  const saveIncome = async () => {
    const salary = Number(String(form.salary).replace(/,/g, '').trim());
    const paydayDay = Number.parseInt(form.payday, 10);
    if (!form.employer.trim() || !Number.isFinite(salary) || salary < 0 || paydayDay < 1 || paydayDay > 31) {
      setFeedbackMessage('income', 'Enter a valid employer, monthly salary, and payday.', 'error');
      return;
    }
    setIncomeSaving(true);
    setFeedbackMessage('income', '');
    try {
      await setupApi.upsertIncome({
        employerName: form.employer,
        monthlySalaryNaira: salary,
        paydayDay,
      });
      setIncome((current) => ({
        ...current,
        employerName: form.employer.trim(),
        monthlyAmount: Math.round(salary * 100),
        paydayDay,
      }));
      const refreshResults = await Promise.allSettled([
        setupApi.getIncome(),
        usersApi.getProfile(),
      ]);
      if (refreshResults[0].status === 'fulfilled') {
        const refreshedIncome = getObject(refreshResults[0].value, ['employerName', 'monthlyAmount', 'paydayDay']);
        setIncome(refreshedIncome);
        setForm((current) => ({
          ...current,
          ...getInitialForm(profile, refreshedIncome),
        }));
      }
      if (refreshResults[1].status === 'fulfilled') {
        const refreshedProfile = getObject(refreshResults[1].value, ['firstName', 'lastName', 'email', 'accountId', 'tier']);
        setProfile((current) => ({
          ...current,
          ...refreshedProfile,
          accountId: getAccountIdentifier(
            refreshResults[1].value,
            refreshedProfile.accountId ?? current.accountId,
          ),
          tier: getAccountTier(refreshResults[1].value, refreshedProfile.tier ?? current.tier),
        }));
        setForm((current) => ({
          ...current,
          ...getInitialForm({ ...profile, ...refreshedProfile }, refreshResults[0].status === 'fulfilled'
            ? getObject(refreshResults[0].value, ['employerName', 'monthlyAmount', 'paydayDay'])
            : income),
        }));
      }
      const refreshFailed = refreshResults.some((result) => result.status === 'rejected');
      setFeedbackMessage(
        'income',
        refreshFailed
          ? 'Salary income source saved, but some profile details could not be refreshed.'
          : 'Salary income source saved.',
        refreshFailed ? 'error' : 'success',
      );
    } catch (error) {
      setFeedbackMessage('income', getErrorMessage(error, 'Unable to save salary income.'), 'error');
    } finally {
      setIncomeSaving(false);
    }
  };
  const updateNotification = async (item, value) => {
    const preferenceChannel = NOTIFICATION_CHANNEL_KEYS[channel];
    if (notificationPending) return;
    const previous = preferences[preferenceChannel][item.key];
    setPreferences((current) => ({
      ...current,
      [preferenceChannel]: { ...current[preferenceChannel], [item.key]: value },
    }));
    setNotificationPending(`${preferenceChannel}.${item.key}`);
    setFeedbackMessage('notifications', '');
    try {
      await usersApi.updateNotificationPreferences({
        [preferenceChannel]: { [item.key]: value },
      });
      setFeedbackMessage('notifications', 'Notification preference updated.');
    } catch (error) {
      setPreferences((current) => ({
        ...current,
        [preferenceChannel]: { ...current[preferenceChannel], [item.key]: previous },
      }));
      setFeedbackMessage(
        'notifications',
        getErrorMessage(error, 'Unable to update notification preference.'),
        'error',
      );
    } finally {
      setNotificationPending('');
    }
  };
  const uploadPhoto = async (event) => {
    if (photoFeedbackTimerRef.current) clearTimeout(photoFeedbackTimerRef.current);
    photoFeedbackTimerRef.current = null;
    const file = event.target.files?.[0];
    event.target.value = '';
    const validationError = validateProfileImageFile(file);
    setPhotoError(validationError);
    if (!file || validationError) return;
    setPhotoSaving(true);
    try {
      const response = await usersApi.uploadProfileImage(file);
      const imageData = getObject(response, ['profileImageUrl', 'imageUrl', 'avatarUrl', 'url', 'profileImage']);
      const imageUrl = firstValue(
        getErrorResponseValue(response, ['profileImageUrl', 'imageUrl', 'avatarUrl', 'url']),
        imageData.profileImage?.url,
      );
      if (!imageUrl) throw new Error('The server did not return the uploaded profile photo.');
      setProfile((current) => ({ ...current, profileImageUrl: imageUrl }));
      setPhotoError('Profile photo updated.');
      photoFeedbackTimerRef.current = setTimeout(() => {
        setPhotoError('');
        photoFeedbackTimerRef.current = null;
      }, 2000);
    } catch (error) {
      setPhotoError(getErrorMessage(error, 'Unable to upload profile photo.'));
    } finally {
      setPhotoSaving(false);
    }
  };
  const submitPasswordChange = async (event) => {
    event.preventDefault();
    if (passwordFeedbackTimerRef.current) clearTimeout(passwordFeedbackTimerRef.current);
    passwordFeedbackTimerRef.current = null;
    setPasswordError('');
    setPasswordSuccess('');
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordError('New password and confirmation do not match.');
      return;
    }
    setPasswordSaving(true);
    try {
      const response = await securityApi.changePassword(passwordForm);
      const token = getErrorResponseValue(response, ['accessToken', 'token']);
      if (token) {
        const remember = Boolean(localStorage.getItem('ps_token'));
        saveToken(token, { remember });
      }
      setPasswordSuccess('Password changed successfully.');
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      passwordFeedbackTimerRef.current = setTimeout(() => {
        setPasswordSuccess('');
        passwordFeedbackTimerRef.current = null;
      }, 2000);
    } catch (error) {
      setPasswordError(getErrorMessage(error, 'Unable to change password.'));
    } finally {
      setPasswordSaving(false);
    }
  };
  const copy = async (value, key, label) => {
    if (copyFeedbackTimerRef.current) clearTimeout(copyFeedbackTimerRef.current);
    const showFeedback = (message, failed = false) => {
      setCopyFeedback({ key, message, failed });
      copyFeedbackTimerRef.current = setTimeout(() => {
        setCopyFeedback(null);
        copyFeedbackTimerRef.current = null;
      }, 2000);
    };
    if (!value || value === '—') {
      showFeedback(`${label} is unavailable.`, true);
      return;
    }
    try {
      await copyTextToClipboard(String(value));
      showFeedback(`${label} copied.`);
    } catch {
      showFeedback(`Could not copy ${label.toLowerCase()}. Please copy it manually.`, true);
    }
  };
  const displayedWallets = wallets.slice(0, 3);

  return (
    <div className="wallet-destinations settings-profile">
      <main className="page">
        <header className="page__header">
          <div className="page__heading">
            <h1 className="page__title">Profile &amp; Setting</h1>
            <nav aria-label="Breadcrumb">
              <ol className="breadcrumb">
                <li className="breadcrumb__item">
                  <button
                    type="button"
                    className="breadcrumb__link"
                    onClick={() => navigate('/dashboard')}
                  >
                    Dashboard
                  </button>
                </li>
                <li className="breadcrumb__item">
                  <span className="breadcrumb__current" aria-current="page">
                    Profile &amp; Setting
                  </span>
                </li>
              </ol>
            </nav>
          </div>
        </header>

        <section className="page__card">
          {isLoading && <Skeleton variant="form" />}
          {loadError && (
            <p className="profile-page__notice profile-page__notice--error" role="alert">
              {loadError}{' '}
              <button type="button" className="breadcrumb__link" onClick={() => setRetryLoad((value) => value + 1)}>
                Retry
              </button>
            </p>
          )}
          <div className="split">
            <aside className="profile-side">
              <section className="profile-card" aria-label="Profile">
                <div className="profile-card__identity">
                  {profile.profileImageUrl ? (
                    <img
                      className="profile-card__avatar"
                      src={profile.profileImageUrl}
                      alt={`${fullName} profile`}
                      width="80"
                      height="80"
                    />
                  ) : (
                    <span className="profile-card__avatar" aria-hidden="true">
                      {fullName.charAt(0).toUpperCase()}
                    </span>
                  )}
                  <div>
                    <h2 className="profile-card__name">{fullName}</h2>
                    <p className="profile-card__tier">{formatTierLabel(profile.tier)}</p>
                  </div>
                </div>
                <dl className="profile-card__meta">
                  <div className="profile-card__row">
                    <dt>Account ID:</dt>
                    <dd>
                      {accountId}
                      <span className="profile-page__copy-wrap">
                        <button
                          type="button"
                          className="profile-card__copy"
                          aria-label="Copy account ID"
                          onClick={() => copy(accountId, 'accountId', 'Account ID')}
                          disabled={accountId === '—'}
                        >
                          <Copy size={20} fill="currentColor" />
                        </button>
                        {copyFeedback?.key === 'accountId' && (
                          <span
                            className={`profile-page__copy-feedback${copyFeedback.failed ? ' profile-page__copy-feedback--error' : ''}`}
                            role={copyFeedback.failed ? 'alert' : 'status'}
                            aria-live="polite"
                          >
                            {copyFeedback.message}
                          </span>
                        )}
                      </span>
                    </dd>
                  </div>
                  <div className="profile-card__row">
                    <dt>Member since:</dt>
                    <dd>{getMemberSince(profile)}</dd>
                  </div>
                </dl>
                <input
                  ref={photoInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="profile-page__file-input"
                  aria-label="Select profile photo"
                  onChange={uploadPhoto}
                />
                <button
                  type="button"
                  className="btn btn--outline-primary btn--lg profile-card__photo-btn"
                  disabled={photoSaving}
                  onClick={() => photoInputRef.current?.click()}
                >
                  {photoSaving ? 'Updating photo…' : 'Change profile photo'}
                </button>
                {photoError && (
                  <p className={`profile-page__feedback${/unable|must be|select|did not/i.test(photoError) ? ' profile-page__feedback--error' : ''}`} role="status">
                    {photoError}
                  </p>
                )}
              </section>

              <section className="panel profile-panel" aria-label="Account and support">
                <h2 className="profile-panel__title">Account Details</h2>
                <div className="account-card">
                  <div className="account-card__top">
                    <span>Account Number:</span>
                    <span className="profile-page__copy-wrap">
                      <button
                        type="button"
                        aria-label="Copy account number"
                        onClick={() => copy(accountNumber, 'accountNumber', 'Account number')}
                        disabled={accountNumber === '—'}
                      >
                        <Copy size={20} fill="currentColor" color="#000" />
                      </button>
                      {copyFeedback?.key === 'accountNumber' && (
                        <span
                          className={`profile-page__copy-feedback${copyFeedback.failed ? ' profile-page__copy-feedback--error' : ''}`}
                          role={copyFeedback.failed ? 'alert' : 'status'}
                          aria-live="polite"
                        >
                          {copyFeedback.message}
                        </span>
                      )}
                    </span>
                  </div>
                  <p className="account-card__number">{accountNumber}</p>
                  <p className="account-card__label">Account Name:</p>
                  <p className="account-card__value">{salaryAccount.accountName || salaryPrimaryAccount.accountName || profile.accountName || fullName}</p>
                  <p className="account-card__label">Bank Name:</p>
                  <p className="account-card__value">{salaryAccount.bankName || salaryPrimaryAccount.bankName || profile.bankName || '—'}</p>
                  {(salaryAccount.status || salaryPrimaryAccount.status) && (
                    <>
                      <p className="account-card__label">Status:</p>
                      <p className="account-card__value">{salaryAccount.status || salaryPrimaryAccount.status}</p>
                    </>
                  )}
                </div>

                <h2 className="profile-panel__title profile-panel__title--spaced">Wallets</h2>
                <ul className="wallet-rows">
                  {displayedWallets.map((wallet) => {
                    const Icon = ICONS[wallet.icon] || Wallet;
                    return (
                      <li key={wallet.id}>
                        <button
                          type="button"
                          className={`wallet-row wallet-row--${wallet.tone || 'green'}`}
                          onClick={() => navigate('/destination')}
                        >
                          <span className="wallet-row__icon">
                            <Icon size={24} strokeWidth={1.75} aria-hidden="true" />
                          </span>
                          <span className="wallet-row__text">
                            <span className="wallet-row__name">{wallet.name}</span>
                            <span className="wallet-row__category">{wallet.category}</span>
                          </span>
                          <span className="wallet-row__balance">{wallet.balance}</span>
                          <ChevronRight size={20} aria-hidden="true" />
                        </button>
                      </li>
                    );
                  })}
                </ul>
                {!displayedWallets.length && !isLoading && (
                  <p className="profile-page__empty">No wallets to show.</p>
                )}

                <h2 className="profile-panel__title profile-panel__title--spaced">Here to help</h2>
                <div className="help-card">
                  <p className="help-card__text">
                    Questions about your account? Our support team is available around the clock.
                  </p>
                  <a className="help-card__link" href="#" onClick={(event) => event.preventDefault()}>
                    Contact support <ArrowRight size={14} aria-hidden="true" />
                  </a>
                </div>
              </section>
            </aside>

            <div className="panel settings-panel">
              <section aria-labelledby="personal-title">
                <h2 id="personal-title" className="settings-panel__title">Personal details</h2>
                <div className="settings-card form-grid">
                  <FormField id="first-name" label="First name">
                    <input
                      id="first-name"
                      className="form-field__input"
                      autoComplete="given-name"
                      disabled={nameLocked}
                      {...input('first')}
                    />
                  </FormField>
                  <FormField id="last-name" label="Last name">
                    <input
                      id="last-name"
                      className="form-field__input"
                      autoComplete="family-name"
                      disabled={nameLocked}
                      {...input('last')}
                    />
                  </FormField>
                  <FormField id="email" label="Email address">
                    <input
                      id="email"
                      type="email"
                      className="form-field__input"
                      autoComplete="email"
                      readOnly
                      {...input('email')}
                    />
                  </FormField>
                  <FormField id="phone" label="Phone Number">
                    <Combo
                      prefixId="phone-code"
                      prefix={form.code}
                      onPrefix={set('code')}
                      prefixOptions={['+1', '+234', '+44']}
                      prefixWidth={72}
                    >
                      <input
                        id="phone"
                        type="tel"
                        className="combo__input"
                        placeholder="345 567 4567"
                        autoComplete="tel-national"
                        {...input('phone')}
                      />
                    </Combo>
                  </FormField>
                  {feedback.personal?.message && (
                    <p className={`profile-page__feedback profile-page__feedback--wide${feedback.personal.type === 'error' ? ' profile-page__feedback--error' : ''}`} role={feedback.personal.type === 'error' ? 'alert' : 'status'}>
                      {feedback.personal.message}
                    </p>
                  )}
                  <div className="profile-page__form-actions">
                    <button
                      type="button"
                      className="btn btn--primary"
                      disabled={personalSaving || isLoading}
                      onClick={savePersonalDetails}
                    >
                      {personalSaving ? 'Saving…' : 'Save personal details'}
                    </button>
                  </div>
                </div>
              </section>

              <section aria-labelledby="salary-title">
                <h2 id="salary-title" className="settings-panel__title">Salary Income Source</h2>
                <div className="settings-card form-grid">
                  <FormField id="employer" label="Employer" className="form-field--full">
                    <input id="employer" className="form-field__input" {...input('employer')} />
                  </FormField>
                  <FormField id="salary" label="Monthly Salary Amount">
                    <Combo
                      prefixId="salary-currency"
                      prefix={form.currency}
                      onPrefix={set('currency')}
                      prefixOptions={['NGN']}
                      prefixWidth={90}
                    >
                      <input
                        id="salary"
                        inputMode="numeric"
                        className="combo__input"
                        {...input('salary')}
                      />
                    </Combo>
                  </FormField>
                  <FormField id="payday" label="Expected Payday Day of Month">
                    <Select id="payday" value={form.payday} onChange={set('payday')} options={PAYDAYS} />
                  </FormField>
                  {feedback.income?.message && (
                    <p className={`profile-page__feedback profile-page__feedback--wide${feedback.income.type === 'error' ? ' profile-page__feedback--error' : ''}`} role={feedback.income.type === 'error' ? 'alert' : 'status'}>
                      {feedback.income.message}
                    </p>
                  )}
                  <div className="profile-page__form-actions">
                    <button
                      type="button"
                      className="btn btn--primary"
                      disabled={incomeSaving || isLoading}
                      onClick={saveIncome}
                    >
                      {incomeSaving ? 'Saving…' : 'Save salary source'}
                    </button>
                  </div>
                </div>
              </section>

              <section aria-labelledby="notif-title">
                <h2 id="notif-title" className="settings-panel__title">Notifications</h2>
                <div className="settings-card">
                  <div className="notif-tabs" role="tablist" aria-label="Notification channel">
                    {NOTIFICATION_CHANNELS.map((item) => (
                      <button
                        type="button"
                        key={item}
                        role="tab"
                        aria-selected={item === channel}
                        className={`notif-tabs__item${item === channel ? ' notif-tabs__item--active' : ''}`}
                        onClick={() => setChannel(item)}
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                  <ul className="notif-list">
                    {NOTIFICATION_ITEMS.map((item) => (
                      <li key={item.key} className="notif-list__item">
                        <span>{item.label}</span>
                        <Toggle
                          checked={preferences[NOTIFICATION_CHANNEL_KEYS[channel]][item.key]}
                          onChange={(value) => updateNotification(item, value)}
                          label={`${channel}: ${item.label}`}
                          disabled={Boolean(notificationPending) || isLoading}
                        />
                      </li>
                    ))}
                  </ul>
                  {feedback.notifications?.message && (
                    <p className={`profile-page__feedback${feedback.notifications.type === 'error' ? ' profile-page__feedback--error' : ''}`} role={feedback.notifications.type === 'error' ? 'alert' : 'status'}>
                      {feedback.notifications.message}
                    </p>
                  )}
                </div>
              </section>

              <section aria-labelledby="security-title">
                <h2 id="security-title" className="settings-panel__title">Security</h2>
                <div className="settings-card security">
                  <div>
                    <p className="security__title">Password</p>
                    <p className="security__meta">
                      {profile.passwordUpdatedAt
                        ? `Last updated ${new Date(profile.passwordUpdatedAt).toLocaleDateString('en-NG')}`
                        : 'Keep your account secure with a strong password.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    className="btn btn--outline-primary security__btn"
                    onClick={() => {
                      setPasswordError('');
                      setPasswordSuccess('');
                      setPasswordOpen(true);
                    }}
                  >
                    Change password
                  </button>
                </div>
              </section>
            </div>
          </div>
        </section>
      </main>
      {passwordOpen && (
        <div
          className="profile-password__overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !passwordSaving) setPasswordOpen(false);
          }}
        >
          <section className="profile-password__modal" role="dialog" aria-modal="true" aria-labelledby="password-title">
            <header className="profile-password__head">
              <h2 id="password-title">Change password</h2>
              <button
                type="button"
                aria-label="Close change password dialog"
                disabled={passwordSaving}
                onClick={() => setPasswordOpen(false)}
              >
                <X size={20} />
              </button>
            </header>
            <form className="profile-password__form" onSubmit={submitPasswordChange}>
              <label className="profile-password__label" htmlFor="current-password">Current password</label>
              <input
                id="current-password"
                className="form-field__input"
                type="password"
                autoComplete="current-password"
                required
                value={passwordForm.currentPassword}
                onChange={(event) => setPasswordForm((current) => ({ ...current, currentPassword: event.target.value }))}
              />
              <label className="profile-password__label" htmlFor="new-password">New password</label>
              <input
                id="new-password"
                className="form-field__input"
                type="password"
                autoComplete="new-password"
                required
                value={passwordForm.newPassword}
                onChange={(event) => setPasswordForm((current) => ({ ...current, newPassword: event.target.value }))}
              />
              <label className="profile-password__label" htmlFor="confirm-password">Confirm new password</label>
              <input
                id="confirm-password"
                className="form-field__input"
                type="password"
                autoComplete="new-password"
                required
                value={passwordForm.confirmPassword}
                onChange={(event) => setPasswordForm((current) => ({ ...current, confirmPassword: event.target.value }))}
              />
              {passwordError && <p className="profile-page__feedback profile-page__feedback--error" role="alert">{passwordError}</p>}
              {passwordSuccess && <p className="profile-page__feedback" role="status">{passwordSuccess}</p>}
              <div className="profile-page__form-actions">
                <button type="submit" className="btn btn--primary" disabled={passwordSaving}>
                  {passwordSaving ? 'Updating…' : 'Update password'}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}
