import { useState } from 'react';
import { ChevronDown, Users, Wallet } from 'lucide-react';
import Modal, { Field } from './Modal.jsx';
import SegmentedControl from './SegmentedControl.jsx';
import { BENEFICIARY_OPTIONS, WALLET_OPTIONS } from '../data.js';
import './CreateSplitRuleModal.css';

const TYPES = [
  { value: 'wallet', title: 'Move to Wallet', desc: 'Internal budget, savings account', Icon: Wallet },
  { value: 'beneficiary', title: 'Send to Beneficiary', desc: 'External bank payout', Icon: Users },
];

export default function CreateSplitRuleModal({ onClose }) {
  const [name, setName] = useState('');
  const [priority, setPriority] = useState('10');
  const [type, setType] = useState('wallet');
  const [method, setMethod] = useState('Fix Amount (₦)');
  const [value, setValue] = useState('');
  const isWallet = type === 'wallet';
  const options = isWallet ? WALLET_OPTIONS : BENEFICIARY_OPTIONS;

  return (
    <Modal
      title="Create Split Rule"
      subtitle="Configure automatic distribution of incoming funds according"
      hideClose
      footerLayout="single"
      onClose={onClose}
      footer={<button className="btn btn--primary btn--lg" onClick={onClose}>Activate Split Rule</button>}
    >
      <Field label="Rule Name *" htmlFor="rule-name">
        <div className="field__control">
          <input id="rule-name" className="field__input" placeholder="e.g Payment for gbese" value={name} onChange={(e) => setName(e.target.value)} required />
        </div>
      </Field>
      <Field label="Priority" htmlFor="rule-priority">
        <div className="field__control">
          <select id="rule-priority" className="field__select" value={priority} onChange={(e) => setPriority(e.target.value)}>
            {Array.from({ length: 10 }, (_, i) => 10 - i).map((n) => <option key={n}>{n}</option>)}
          </select>
          <ChevronDown className="field__chevron" size={22} aria-hidden="true" />
        </div>
      </Field>

      <fieldset className="field field--full split-type">
        <legend className="field__label">Destination Type *</legend>
        <div className="split-type__options">
          {TYPES.map(({ value: v, title, desc, Icon }) => (
            <label key={v} className={`dest-card${type === v ? ' dest-card--selected' : ''}`}>
              <input type="radio" name="destination-type" className="sr-only" value={v} checked={type === v} onChange={() => setType(v)} />
              <span className="dest-card__icon"><Icon size={20} fill={v === 'wallet' ? 'currentColor' : 'none'} aria-hidden="true" /></span>
              <span className="dest-card__text">
                <span className="dest-card__title">{title}</span>
                <span className="dest-card__desc">{desc}</span>
              </span>
              <span className="dest-card__radio" aria-hidden="true" />
            </label>
          ))}
        </div>
      </fieldset>

      <Field label={isWallet ? 'Select Wallet *' : 'Select Beneficiary *'} htmlFor="rule-destination" className="field--full">
        <div className="field__control">
          <select id="rule-destination" className="field__select split-select" key={type}>
            {options.map((o) => <option key={o}>{o}</option>)}
          </select>
          <ChevronDown className="field__chevron" size={22} aria-hidden="true" />
        </div>
      </Field>

      <div className="field field--full">
        <span className="field__label" id="method-label">Allocation Method &amp; Value *</span>
        <div className="split-method">
          <SegmentedControl label="Allocation method" options={['Fix Amount (₦)', 'Percentage (%)']} value={method} onChange={setMethod} />
        </div>
        <div className="field__control">
          <input
            className="field__input"
            aria-labelledby="method-label"
            inputMode="numeric"
            placeholder={method.startsWith('Fix') ? 'e.g ₦30,000' : 'e.g 20%'}
            value={value}
            onChange={(e) => setValue(e.target.value)}
          />
        </div>
      </div>
    </Modal>
  );
}
