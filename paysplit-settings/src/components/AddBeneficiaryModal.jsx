import { useState } from 'react';
import { ChevronDown, CircleCheck } from 'lucide-react';
import Modal, { Field } from './Modal.jsx';
import { BANKS, CATEGORIES } from '../data.js';

export default function AddBeneficiaryModal({ onClose }) {
  const [bank, setBank] = useState('');
  const [account, setAccount] = useState('');
  const [category, setCategory] = useState('Emergency');
  const [note, setNote] = useState('');
  const verified = account.length === 10; // mock name-enquiry result

  return (
    <Modal
      title="Add Recipient/Beneficiary"
      onClose={onClose}
      footer={
        <>
          <button className="btn btn--outline btn--lg" onClick={onClose}>Save</button>
          <button className="btn btn--primary btn--lg" onClick={onClose}>Create Rule</button>
        </>
      }
    >
      <Field label="Bank Name *" htmlFor="bank" className="field--full">
        <div className="field__control">
          <select id="bank" className={`field__select${bank ? '' : ' field__select--placeholder'}`} value={bank} onChange={(e) => setBank(e.target.value)} required>
            <option value="" disabled>e.g Access bank</option>
            {BANKS.map((b) => <option key={b}>{b}</option>)}
          </select>
          <ChevronDown className="field__chevron" size={22} aria-hidden="true" />
        </div>
      </Field>
      <Field label="Account  Number (10 Digits)" htmlFor="account">
        <div className="field__control">
          <input id="account" className="field__input" inputMode="numeric" maxLength={10} placeholder="e.g 1234567898" value={account} onChange={(e) => setAccount(e.target.value.replace(/\D/g, ''))} />
        </div>
        {verified && (
          <span className="field__verified">Ali Dabbs <CircleCheck size={18} fill="currentColor" stroke="#fff" aria-label="Verified" /></span>
        )}
      </Field>
      <Field label="Select Category" htmlFor="beneficiary-category">
        <div className="field__control">
          <select id="beneficiary-category" className="field__select" value={category} onChange={(e) => setCategory(e.target.value)}>
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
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
