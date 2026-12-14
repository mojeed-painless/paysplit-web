import { useEffect, useState } from 'react';
import { ChevronDown, CircleCheck } from 'lucide-react';
import { beneficiariesApi } from '../../../api/beneficiaries.js';
import { categoriesApi } from '../../../api/categories.js';
import { getFriendlyErrorMessage } from '../../../utils/errorMessages.js';
import Modal, { Field } from './Modal.jsx';
import { getBankCode, getCategoryId, getCollection } from '../destinationHelpers.js';

export default function AddBeneficiaryModal({ onClose, onCreated }) {
  const [bankCode, setBankCode] = useState('');
  const [banks, setBanks] = useState([]);
  const [account, setAccount] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [categories, setCategories] = useState([]);
  const [note, setNote] = useState('');
  const [accountName, setAccountName] = useState('');
  const [resolving, setResolving] = useState(false);
  const [lookupError, setLookupError] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    Promise.all([beneficiariesApi.getBanks(), categoriesApi.list()])
      .then(([banksResponse, categoriesResponse]) => {
        if (!active) return;
        const bankItems = getCollection(banksResponse, ['banks', 'items'], 'bank');
        const categoryItems = getCollection(categoriesResponse, ['categories', 'items'], 'category');
        setBanks(bankItems);
        setCategories(categoryItems);
        setBankCode(String(getBankCode(bankItems[0]) || ''));
        setCategoryId(String(getCategoryId(categoryItems[0]) || ''));
      })
      .catch((loadError) => {
        if (active) {
          setError(getFriendlyErrorMessage(loadError, 'Unable to load bank and category options.'));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!bankCode || !/^\d{10}$/.test(account)) {
      setAccountName('');
      setLookupError('');
      setResolving(false);
      return undefined;
    }

    let active = true;
    setAccountName('');
    setResolving(true);
    setLookupError('');
    const timer = setTimeout(() => {
      beneficiariesApi.resolveAccount({ bankCode, accountNumber: account })
        .then((response) => {
          const payload = response?.data ?? response;
          const resolved = payload?.account ?? payload?.resolvedAccount ??
            payload?.data?.account ?? payload?.result?.account ?? {};
          const name =
            payload?.accountName ||
            payload?.name ||
            payload?.result?.accountName ||
            resolved?.accountName ||
            resolved?.name ||
            '';
          if (!active) return;
          if (!name) {
            setAccountName('');
            setLookupError('The bank did not return an account name. Check the details and retry.');
            return;
          }
          setAccountName(name);
        })
        .catch((lookupFailure) => {
          if (active) {
            setAccountName('');
            setLookupError(
              getFriendlyErrorMessage(lookupFailure, 'Unable to verify this bank account.'),
            );
          }
        })
        .finally(() => {
          if (active) setResolving(false);
        });
    }, 300);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [account, bankCode]);

  const addBeneficiary = async () => {
    if (!bankCode || !/^\d{10}$/.test(account) || !categoryId) {
      setError('Choose a bank and category, and enter a 10-digit account number.');
      return;
    }

    setSaving(true);
    setError('');
    try {
      if (!accountName) {
        setError(lookupError || 'Wait for the account name to be verified before continuing.');
        return;
      }

      await beneficiariesApi.create({
        bankCode,
        accountNumber: account,
        categoryId,
        narration: note,
      });
      onCreated();
    } catch (createError) {
      setError(getFriendlyErrorMessage(createError, 'Unable to add this beneficiary.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      title="Add Recipient/Beneficiary"
      onClose={onClose}
      footer={
        <>
          <button className="btn btn--outline btn--lg" onClick={onClose}>Cancel</button>
          <button className="btn btn--primary btn--lg" onClick={addBeneficiary} disabled={loading || saving || resolving}>
            {saving ? 'Adding…' : 'Add Beneficiary'}
          </button>
        </>
      }
    >
      {error && <p className="field--full" role="alert">{error}</p>}
      <Field label="Bank Name *" htmlFor="bank" className="field--full">
        <div className="field__control">
          <select id="bank" className={`field__select${bankCode ? '' : ' field__select--placeholder'}`} value={bankCode} onChange={(e) => setBankCode(e.target.value)} required disabled={loading}>
            <option value="" disabled>e.g Access bank</option>
            {banks.map((bank) => (
              <option key={getBankCode(bank)} value={getBankCode(bank)}>
                {bank.name || bank.bankName || bank.bank_name}
              </option>
            ))}
          </select>
          <ChevronDown className="field__chevron" size={22} aria-hidden="true" />
        </div>
      </Field>
      <Field label="Account  Number (10 Digits)" htmlFor="account">
        <div className="field__control">
          <input id="account" className="field__input" inputMode="numeric" maxLength={10} placeholder="e.g 1234567898" value={account} onChange={(e) => { setAccount(e.target.value.replace(/\D/g, '')); setAccountName(''); }} />
        </div>
        {resolving && <span role="status">Verifying account…</span>}
        {accountName && (
          <span className="field__verified">{accountName} <CircleCheck size={18} fill="currentColor" stroke="#fff" aria-label="Verified" /></span>
        )}
        {lookupError && <span role="alert">{lookupError}</span>}
      </Field>
      <Field label="Select Category" htmlFor="beneficiary-category">
        <div className="field__control">
          <select id="beneficiary-category" className="field__select" value={categoryId} onChange={(e) => setCategoryId(e.target.value)} disabled={loading}>
            {categories.map((category) => (
              <option key={getCategoryId(category)} value={getCategoryId(category)}>{category.name}</option>
            ))}
          </select>
          <ChevronDown className="field__chevron" size={22} aria-hidden="true" />
        </div>
      </Field>
      <Field label="Payment Narration / Reference Note (optional)" htmlFor="note" className="field--full">
        <div className="field__control">
          <input id="note" className="field__input" placeholder="e.g., payment for rent" value={note} onChange={(e) => setNote(e.target.value)} />
        </div>
      </Field>
    </Modal>
  );
}
