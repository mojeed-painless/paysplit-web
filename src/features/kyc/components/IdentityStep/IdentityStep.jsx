import { CloudUpload } from 'lucide-react';
import StepShell from '../StepShell';
import './IdentityStep.css';

function Segmented({ options, value, onSelect, label }) {
  return (
    <div className="kyc__segmented" role="tablist" aria-label={label}>
      {options.map(([id, text]) => (
        <button
          key={id}
          type="button"
          role="tab"
          aria-selected={value === id}
          className={`kyc__segmented-item ${value === id ? 'kyc__segmented-item--active' : ''}`}
          onClick={() => onSelect(id)}
        >
          {text}
        </button>
      ))}
    </div>
  );
}

export default function IdentityStep({
  data,
  submitting,
  onChange,
  onSubmitBvn,
  onSubmitDoc,
  onPrevious,
  onSkip,
}) {
  const isNigeria = data.region === 'ng';

  return (
    <StepShell
      title="Select Verification Region"
      subtitle="Provide government identification credentials corresponding to your country."
      disabled={submitting}
      onPrevious={onPrevious}
      onSkip={onSkip}
      footer={
        <button
          type="button"
          className="kyc__btn"
          onClick={isNigeria ? onSubmitBvn : onSubmitDoc}
          disabled={submitting}
        >
          {submitting
            ? 'Submitting…'
            : isNigeria
              ? (data.idMethod === 'bvn' ? 'Verify BVN' : 'Verify NIN')
              : 'Submit for verification'}
        </button>
      }
    >
      <div className="kyc__region" role="radiogroup" aria-label="Verification region">
        <label
          className={`kyc__region-card ${isNigeria ? 'kyc__region-card--active' : ''}`}
        >
          <span className="kyc__region-text">
            <span className="kyc__region-title">Nigeria Identity</span>
            <span className="kyc__region-sub">BVN + NIN</span>
          </span>
          <input
            type="radio"
            name="region"
            value="ng"
            checked={isNigeria}
            onChange={(event) => onChange({ region: event.target.value })}
          />
        </label>
        <label
          className={`kyc__region-card ${!isNigeria ? 'kyc__region-card--active' : ''}`}
        >
          <span className="kyc__region-text">
            <span className="kyc__region-title">International ID</span>
            <span className="kyc__region-sub">Passport / Driver’s License</span>
          </span>
          <input
            type="radio"
            name="region"
            value="intl"
            checked={!isNigeria}
            onChange={(event) => onChange({ region: event.target.value })}
          />
        </label>
      </div>

      <div className="kyc__field">
        <span className="kyc__label">Select Identity Verification Method *</span>

        {isNigeria ? (
          <>
            <Segmented
              label="Identity method"
              value={data.idMethod}
              onSelect={(idMethod) => onChange({ idMethod })}
              options={[['bvn', 'Bank Verification Number (BVN)'], ['nin', 'National ID (NIN)']]}
            />
            <div className="kyc__control">
              <input
                className="kyc__control-input"
                inputMode="numeric"
                placeholder="e.g,. 22234918239"
                aria-label={data.idMethod === 'bvn' ? 'BVN' : 'NIN'}
                value={data.idNumber}
                onChange={(e) => onChange({ idNumber: e.target.value.replace(/\D/g, '').slice(0, 11) })}
              />
            </div>
            <p className="kyc__hint">
              Dial *565*0# on your registered mobile number to check BVN. Your identifier is strictly
              encrypted and transmitted via secure TLS to the approved verification provider. It is
              never logged in plaintext.
            </p>
          </>
        ) : (
          <>
            <Segmented
              label="Document type"
              value={data.docType}
              onSelect={(docType) => onChange({ docType })}
              options={[['passport', 'Passport'], ['license', 'Driver’s License']]}
            />
            <label className="kyc__upload">
              <CloudUpload size={16} strokeWidth={1.5} />
              <span className="kyc__upload-title">Click to upload or drag and drop</span>
              <span className="kyc__upload-sub">
                {data.frontFile?.name || 'PNG, JPG (up to 2MB)'}
              </span>
              <input
                type="file"
                accept="image/png,image/jpeg"
                className="kyc__upload-input"
                onChange={(event) => onChange({ frontFile: event.target.files?.[0] || null })}
              />
            </label>
          </>
        )}
      </div>
    </StepShell>
  );
}
