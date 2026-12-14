import './ui.css';

export default function SegmentedControl({ options, value, onChange, label, variant }) {
  return (
    <div className={`segmented${variant ? ` segmented--${variant}` : ''}`} role="tablist" aria-label={label}>
      {options.map((opt) => (
        <button
          key={opt}
          role="tab"
          aria-selected={opt === value}
          className={`segmented__item${opt === value ? ' segmented__item--active' : ''}`}
          onClick={() => onChange?.(opt)}
        >
          {opt}
        </button>
      ))}
    </div>
  );
}
