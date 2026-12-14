import { useEffect, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { categoriesApi } from '../../../api/categories.js';
import { walletsApi } from '../../../api/wallets.js';
import { getFriendlyErrorMessage } from '../../../utils/errorMessages.js';
import { DEFAULT_ACCENT_COLORS, normalizeAccentColors } from '../../dashboard/setup-checklist/accentColorOptions.js';
import Modal, { Field } from './Modal.jsx';
import { getCategoryId, getCollection } from '../destinationHelpers.js';

export default function CreateWalletModal({ onClose, onCreated, wallet }) {
  const editing = Boolean(wallet?.id);
  const [name, setName] = useState(wallet?.name || '');
  const [categoryId, setCategoryId] = useState(String(wallet?.categoryId || ''));
  const [categories, setCategories] = useState([]);
  const [amount, setAmount] = useState(wallet?.targetAmountNaira || '');
  const [noTarget, setNoTarget] = useState(Boolean(wallet?.noTarget));
  const [accentColors, setAccentColors] = useState(DEFAULT_ACCENT_COLORS);
  const [color, setColor] = useState(
    String(wallet?.accentColor || DEFAULT_ACCENT_COLORS[0]).toLowerCase(),
  );
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    Promise.allSettled([categoriesApi.list(), walletsApi.getAccentColors()])
      .then(([categoriesResult, colorsResult]) => {
        if (!active) return;
        if (categoriesResult.status === 'rejected') {
          setError(getFriendlyErrorMessage(categoriesResult.reason, 'Unable to load wallet categories.'));
          return;
        }

        const categoryItems = getCollection(
          categoriesResult.value,
          ['categories', 'items'],
          'category',
        );
        setCategories(categoryItems);
        if (!wallet?.categoryId) {
          setCategoryId(String(getCategoryId(categoryItems[0]) || ''));
        }
        const colors = colorsResult.status === 'fulfilled'
          ? normalizeAccentColors(colorsResult.value)
          : DEFAULT_ACCENT_COLORS;
        setAccentColors(colors);
        if (!wallet?.accentColor) setColor(colors[0]);
      })
      .catch((loadError) => {
        if (active) {
          setError(getFriendlyErrorMessage(loadError, 'Unable to load wallet options.'));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [wallet?.categoryId, wallet?.accentColor]);

  const createWallet = async () => {
    if (!name.trim() || !categoryId || (!noTarget && (!Number.isFinite(Number(amount)) || Number(amount) <= 0))) {
      setError('Enter a wallet name, category, and valid target amount.');
      return;
    }

    setSaving(true);
    setError('');
    try {
      const input = {
        name,
        categoryId,
        targetAmountNaira: amount,
        noTarget,
        accentColor: color,
      };
      if (editing) {
        await walletsApi.update(wallet.id, input);
      } else {
        await walletsApi.create(input);
      }
      await onCreated();
    } catch (createError) {
      setError(getFriendlyErrorMessage(createError, 'Unable to create the wallet.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      title={editing ? 'Edit Wallet' : 'Create New Wallet'}
      onClose={onClose}
      footer={
        <>
          <button className="btn btn--outline btn--lg" onClick={onClose}>Cancel</button>
          <button className="btn btn--primary btn--lg" onClick={createWallet} disabled={loading || saving}>
            {saving ? (editing ? 'Saving…' : 'Creating…') : editing ? 'Save changes' : 'Create Wallet'}
          </button>
        </>
      }
    >
      {error && <p className="field--full" role="alert">{error}</p>}
      <Field label="Wallet Name *" htmlFor="wallet-name">
        <div className="field__control">
          <input id="wallet-name" className="field__input" placeholder="e.g Children school fees" value={name} onChange={(e) => setName(e.target.value)} required />
        </div>
      </Field>
      <Field label="Select Category" htmlFor="wallet-category">
        <div className="field__control">
          <select id="wallet-category" className="field__select" value={categoryId} onChange={(e) => setCategoryId(e.target.value)} disabled={loading}>
            {categories.map((category) => (
              <option key={getCategoryId(category)} value={getCategoryId(category)}>{category.name}</option>
            ))}
          </select>
          <ChevronDown className="field__chevron" size={22} aria-hidden="true" />
        </div>
      </Field>
      <Field label="Budget Target Amount (₦)" htmlFor="wallet-amount">
        <div className="field__control">
          <input id="wallet-amount" className="field__input" type="number" min="0" step="any" inputMode="numeric" placeholder="e.g ₦1,500,000" value={amount} disabled={noTarget} onChange={(e) => setAmount(e.target.value)} />
        </div>
        <label className="field__check">
          <input
            type="checkbox"
            className="checkbox"
            checked={noTarget}
            onChange={(e) => {
              const checked = e.target.checked;
              setNoTarget(checked);
              if (checked) setAmount('');
            }}
          />
          No Targeted Amount
        </label>
      </Field>
      <Field label="Accent Color" htmlFor="wallet-color">
        <div className="field__control">
          <span className="field__dot" style={{ background: color }} aria-hidden="true" />
          <select id="wallet-color" className="field__select field__select--with-dot" value={color} onChange={(e) => setColor(e.target.value)}>
            {accentColors.map((accentColor) => (
              <option key={accentColor} value={accentColor}>
                {accentColor.charAt(0).toUpperCase() + accentColor.slice(1)}
              </option>
            ))}
          </select>
          <ChevronDown className="field__chevron" size={22} aria-hidden="true" />
        </div>
      </Field>
    </Modal>
  );
}
