import { useEffect, useRef, useState } from 'react';
import StepShell from '../StepShell';
import './LivenessStep.css';

export default function LivenessStep({ onCapture, onPrevious, submitting = false }) {
  const videoRef = useRef(null);
  const fileInputRef = useRef(null);
  const streamRef = useRef(null);
  const [cameraReady, setCameraReady] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [cameraStopped, setCameraStopped] = useState(false);

  useEffect(() => {
    let active = true;

    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError('Camera access is not available in this browser. Upload a selfie to continue.');
      return undefined;
    }

    navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false })
      .then((stream) => {
        if (!active) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          setCameraReady(true);
          setCameraStopped(false);
        }
      })
      .catch(() => {
        if (active) {
          setCameraError('Camera access was denied or unavailable. Upload a selfie to continue.');
        }
      });

    return () => {
      active = false;
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    };
  }, []);

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
  };

  const captureSelfie = async () => {
    const video = videoRef.current;
    if (!cameraReady || !video?.videoWidth) {
      fileInputRef.current?.click();
      return;
    }

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d')?.drawImage(video, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.9));

    if (!blob) {
      setCameraError('Could not capture an image. Please upload a selfie instead.');
      return;
    }

    stopCamera();
    setCameraReady(false);
    setCameraStopped(true);
    await onCapture(new File([blob], 'kyc-selfie.jpg', { type: 'image/jpeg' }));
  };

  const chooseSelfie = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (file) {
      stopCamera();
      setCameraReady(false);
      setCameraStopped(true);
      await onCapture(file);
    }
  };

  return (
    <StepShell
      title="Biometric Liveness Verification"
      subtitle="Ensure you are in good lighting. Look directly into the camera frame."
      onPrevious={onPrevious}
      disabled={submitting}
      footer={
        <button
          type="button"
          className="kyc__btn"
          onClick={cameraError || cameraStopped ? () => fileInputRef.current?.click() : captureSelfie}
          disabled={submitting}
        >
          {submitting ? 'Verifying…' : cameraError || cameraStopped ? 'Upload selfie' : 'Take shot'}
        </button>
      }
    >
      <figure className="kyc__camera">
        <div className="kyc__camera-stage">
          <div className="kyc__camera-oval">
            <video
              ref={videoRef}
              className="kyc__camera-img"
              autoPlay
              muted
              playsInline
              aria-label="Live camera preview"
            />
          </div>
        </div>
        <figcaption className="kyc__camera-caption">Position your face inside the oval</figcaption>
        {cameraError && <p className="kyc__hint" role="alert">{cameraError}</p>}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg"
          capture="user"
          onChange={chooseSelfie}
          style={{ display: 'none' }}
        />
      </figure>
    </StepShell>
  );
}
