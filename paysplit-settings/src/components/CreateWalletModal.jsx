import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import Modal, { Field } from './Modal.jsx';
import { ACCENT_COLORS, CATEGORIES } from '../data.js';

export default function CreateWalletModal({ onClose }) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Emergency');
  const [amount, setAmount] = useState('');
  const [noTarget, setNoTarget] = useState(false);
  const [color, setColor] = useState(ACCENT_COLORS[0].value);

  return (
    <Modal
      title="Create New Wallet"
      onClose={onClose}
      footer={
        <>
          <button className="btn btn--outline btn--lg" onClick={onClose}>Save</button>
          <button className="btn btn--primary btn--lg" onClick={onClose}>Create Rule</button>
        </>
      }
    >
      <Field label="Wallet Name *" htmlFor="wallet-name">
        <div className="field__control">
          <input id="wallet-name" className="field__input" placeholder="e.g Children school fees" value={name} onChange={(e) => setName(e.target.value)} required />
        </div>
      </Field>
      <Field label="Select Category" htmlFor="wallet-category">
        <div className="field__control">
          <select id="wallet-category" className="field__select" value={category} onChange={(e) => setCategory(e.target.value)}>
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
          <ChevronDown className="field__chevron" size={22} aria-hidden="true" />
        </div>
      </Field>
      <Field label="Budget Target Amount (₦)" htmlFor="wallet-amount">
        <div className="field__control">
          <input id="wallet-amount" className="field__input" inputMode="numeric" placeholder="e.g ₦1,500,000" value={amount} disabled={noTarget} onChange={(e) => setAmount(e.target.value)} />
        </div>
        <label className="field__check">
          <input type="checkbox" className="checkbox" checked={noTarget} onChange={(e) => setNoTarget(e.target.checked)} />
          No Targeted Amount
        </label>
      </Field>
      <Field label="Accent Color" htmlFor="wallet-color">
        <div className="field__control">
          <span className="field__dot" style={{ background: color }} aria-hidden="true" />
          <select id="wallet-color" className="field__select field__select--with-dot" value={color} onChange={(e) => setColor(e.target.value)}>
            {ACCENT_COLORS.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
          </select>
          <ChevronDown className="field__chevron" size={22} aria-hidden="true" />
        </div>
      </Field>
    </Modal>
  );
}
