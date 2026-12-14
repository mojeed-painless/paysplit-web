import logo from '../assets/merchant-logo.png';
import './ui.css';

/** Tintable icon: the supplied Merchant_logo.png is used as a mask so one asset can be red, blue or green. */
export default function MerchantIcon({ tone = 'red' }) {
  return (
    <span className={`merchant-icon merchant-icon--${tone}`} aria-hidden="true">
      <span className="merchant-icon__glyph" style={{ '--glyph': `url(${logo})` }} />
    </span>
  );
}
