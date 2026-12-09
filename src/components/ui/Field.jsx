import { useId } from 'react';
import './Field.css';

export default function Field({
  label,
  type = 'text',
  placeholder,
  value,
  onChange,
  name,
  autoComplete,
  trailing,
  required = true,
}) {
  const id = useId();
  return (
    <div className="field">
      <label className="field__label" htmlFor={id}>
        {label}
      </label>
      <div className="field__control">
        <input
          id={id}
          className={`field__input${trailing ? ' field__input--with-trailing' : ''}`}
          type={type}
          name={name}
          placeholder={placeholder}
          value={value}
          autoComplete={autoComplete}
          required={required}
          onChange={(e) => onChange(e.target.value)}
        />
        {trailing && <span className="field__trailing">{trailing}</span>}
      </div>
    </div>
  );
}
