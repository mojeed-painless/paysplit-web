import './StoreButton.css';

export default function StoreButton({ icon, eyebrow, label, href = '#' }) {
  return (
    <a className="store-button" href={href}>
      <span className="store-button__icon">{icon}</span>
      <span className="store-button__text">
        <span className="store-button__eyebrow">{eyebrow}</span>
        <span className="store-button__label">{label}</span>
      </span>
    </a>
  );
}
