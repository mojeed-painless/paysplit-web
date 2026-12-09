import { useId } from 'react';

/** Rounded octagon with a diagonal slit, as used for the PaySplit mark. */
export function LogoMark({ size = 24, color = 'currentColor', className }) {
  const uid = useId().replace(/:/g, '');
  const octagon = 'M7.2 1.6h9.6l5.6 5.6v9.6l-5.6 5.6H7.2l-5.6-5.6V7.2z';
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <mask id={`gap-${uid}`} maskUnits="userSpaceOnUse" x="-4" y="-4" width="32" height="32">
          <rect x="-4" y="-4" width="32" height="32" fill="#fff" />
          <line x1="3" y1="21" x2="21" y2="3" stroke="#000" strokeWidth="3.2" />
        </mask>
        <mask id={`out-${uid}`} maskUnits="userSpaceOnUse" x="-4" y="-4" width="32" height="32">
          <rect x="-4" y="-4" width="32" height="32" fill="#fff" />
          <path d={octagon} fill="#000" />
        </mask>
      </defs>
      <path d={octagon} fill={color} mask={`url(#gap-${uid})`} />
      <line
        x1="1.4"
        y1="22.6"
        x2="22.6"
        y2="1.4"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        mask={`url(#out-${uid})`}
      />
    </svg>
  );
}

export function ArrowRight({ size = 16, className }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M2.5 8h11M9 3.5 13.5 8 9 12.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function AppleIcon({ size = 24, className }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701" />
    </svg>
  );
}

export function PlayIcon({ size = 24, className }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4.5 3.2v17.6c0 .5.55.8.98.55l15-8.8a.64.64 0 0 0 0-1.1l-15-8.8a.64.64 0 0 0-.98.55Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M4.7 3.6 14 12l-9.3 8.4M14 12l2.8-2.8M14 12l2.8 2.8" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

export function CloseIcon({ size = 20, className }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="m4 4 12 12M16 4 4 16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function EyeIcon({ size = 24, className }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M2.4 12.4c1.9-3.6 5.3-6.2 9.6-6.2s7.7 2.6 9.6 6.2c-1.9 3.6-5.3 6.2-9.6 6.2s-7.7-2.6-9.6-6.2Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <circle cx="12" cy="12.4" r="3.1" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

export function StarIcon({ size = 14, className }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 14 14" fill="currentColor" aria-hidden="true">
      <path d="M7 1.2l1.7 3.5 3.8.5-2.8 2.7.7 3.8L7 9.8l-3.4 1.9.7-3.8L1.5 5.2l3.8-.5z" />
    </svg>
  );
}

export function CheckIcon({ size = 92, className }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 56 56" fill="none" aria-hidden="true">
      <path d="M11 29.5 22.5 40.5 45 16" stroke="currentColor" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
