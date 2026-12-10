import { useRef } from 'react';
import StepShell from '../StepShell';
import './LivenessStep.css';
import liveness from '/assets/bio-image.jpg';

export default function LivenessStep({
  selfieFile,
  submitting,
  onSelectSelfie,
  onCapture,
  onPrevious,
  onSkip,
}) {
  const fileInput = useRef(null);

  return (
    <StepShell
      title="Biometric Liveness Verification"
      subtitle="Ensure you are in good lighting. Look directly into the camera frame."
      disabled={submitting}
      onPrevious={onPrevious}
      onSkip={onSkip}
      footer={
        <>
          <input
            ref={fileInput}
            className="kyc__camera-input"
            type="file"
            accept="image/png,image/jpeg"
            aria-label="Choose a selfie image"
            onChange={(event) => onSelectSelfie(event.target.files?.[0] || null)}
          />
          <button
            type="button"
            className="kyc__btn"
            onClick={() => (selfieFile ? onCapture(selfieFile) : fileInput.current?.click())}
            disabled={submitting}
          >
            {submitting ? 'Verifying…' : selfieFile ? 'Verify liveness' : 'Take shot'}
          </button>
        </>
      }
    >
      <figure className="kyc__camera">
        <div className="kyc__camera-stage">
          <div className="kyc__camera-oval">
            <img
              className="kyc__camera-img"
              src={liveness}
              alt="Live camera preview showing a face centered in the oval guide"
            />
          </div>
        </div>
        <figcaption className="kyc__camera-caption">
          {selfieFile?.name || 'Position your face inside the oval'}
        </figcaption>
      </figure>
    </StepShell>
  );
}
