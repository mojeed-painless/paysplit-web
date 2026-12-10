import StepShell from '../StepShell';
import './LivenessStep.css';
import liveness from '/assets/bio-image.jpg'

export default function LivenessStep({ onCapture, onPrevious, onSkip }) {
  return (
    <StepShell
      title="Biometric Liveness Verification"
      subtitle="Ensure you are in good lighting. Look directly into the camera frame."
      onPrevious={onPrevious}
      onSkip={onSkip}
      footer={
        <button type="button" className="kyc__btn" onClick={onCapture}>Take shot</button>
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
        <figcaption className="kyc__camera-caption">Position your face inside the oval</figcaption>
      </figure>
    </StepShell>
  );
}
