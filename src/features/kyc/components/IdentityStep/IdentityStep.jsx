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

const METHOD_LABELS = {
  bvn: 'Bank Verification Number (BVN)',
  nin: 'National ID (NIN)',
};

const DOCUMENT_LABELS = {
  passport: 'Passport',
  drivers_license: 'Driver’s License',
};

function UploadInput({ label, file, onSelect, required = false }) {
  const inputId = `kyc-${label.toLowerCase().replace(/\s+/g, '-')}`;

  return (
    <label className="kyc__upload" htmlFor={inputId}>
      <CloudUpload size={16} strokeWidth={1.5} />
      <span className="kyc__upload-title">{file?.name || `${label}${required ? ' *' : ' (optional)'}`}</span>
      <span className="kyc__upload-sub">PNG, JPG (up to 2MB)</span>
      <input
        id={inputId}
        type="file"
        accept="image/png,image/jpeg"
        className="kyc__upload-input"
        required={required}
        onChange={(event) => onSelect(event.target.files?.[0] || null)}
      />
    </label>
  );
}

export default function IdentityStep({
  data,
  documentTypes = ['passport', 'drivers_license'],
  onChange,
  onSubmitNigeria,
  onSubmitInternational,
  onPrevious,
  submitting = false,
}) {
  const isNigeria = data.countryCode === 'NG';
  const idMethods = Object.keys(METHOD_LABELS);
  const docs = documentTypes.filter((type) => DOCUMENT_LABELS[type]);
  const canSubmit = isNigeria ? idMethods.includes(data.idMethod) : docs.includes(data.docType);

  return (
    <StepShell
      title="Select Verification Region"
      subtitle="Provide government identification credentials corresponding to your country."
      onPrevious={onPrevious}
      disabled={submitting}
      footer={
        <button
          type="button"
          className="kyc__btn"
          onClick={isNigeria ? onSubmitNigeria : onSubmitInternational}
          disabled={submitting || !canSubmit}
        >
          {submitting
            ? 'Submitting…'
            : isNigeria
              ? `Verify ${data.idMethod?.toUpperCase()}`
              : 'Submit for verification'}
        </button>
      }
    >
      <div className="kyc__field">
        <span className="kyc__label">
          {isNigeria ? 'Select Identity Verification Method *' : 'Select Identity Document *'}
        </span>

        {isNigeria ? (
          <>
            <Segmented
              label="Identity method"
              value={data.idMethod}
              onSelect={(idMethod) => onChange({ idMethod })}
              options={idMethods.map((method) => [method, METHOD_LABELS[method]])}
            />
            <div className="kyc__control">
              <input
                className="kyc__control-input"
                inputMode="numeric"
                placeholder="e.g,. 22234918239"
                aria-label={data.idMethod === 'bvn' ? 'BVN' : 'NIN'}
                value={data.idNumber}
                required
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
            <div className="kyc__field">
              <span className="kyc__label">BVN and National ID (NIN)</span>
              <div className="kyc__segmented" aria-label="BVN and NIN identity options">
                {idMethods.map((method) => (
                  <span key={method} className="kyc__segmented-item">
                    {METHOD_LABELS[method]}
                  </span>
                ))}
              </div>
              <p className="kyc__hint">
                These Nigerian identity options are shown for reference. International verification
                uses the document you upload below.
              </p>
            </div>
            <Segmented
              label="Document type"
              value={data.docType}
              onSelect={(docType) => onChange({ docType })}
              options={docs.map((type) => [type, DOCUMENT_LABELS[type]])}
            />
            <UploadInput
              label="Front of document"
              file={data.frontFile}
              required
              onSelect={(frontFile) => onChange({ frontFile })}
            />
            <UploadInput
              label="Back of document"
              file={data.backFile}
              onSelect={(backFile) => onChange({ backFile })}
            />
          </>
        )}
      </div>
    </StepShell>
  );
}
