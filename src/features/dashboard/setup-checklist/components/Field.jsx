import { ChevronDown } from 'lucide-react';

export function Field({ label, children, className = '' }) {
  return (
    <label className={`field ${className}`}>
      <span className="field__label">{label}</span>
      {children}
    </label>
  );
}

export function TextInput({ value, ...props }) {
  return <input className="field__control" {...props} value={value ?? ''} />;
}

export function Select({ children, ...props }) {
  return (
    <span className="select">
      <select className="field__control select__native" {...props}>{children}</select>
      <ChevronDown className="select__icon" size={22} aria-hidden="true" />
    </span>
  );
}

Select.Icon = function SelectIcon() {
  return <ChevronDown className="select__icon" size={22} aria-hidden="true" />;
};
