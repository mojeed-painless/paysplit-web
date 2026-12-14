import { Search } from 'lucide-react';
import './ui.css';

export default function SearchField({ value, onChange }) {
  return (
    <label className="search">
      <Search size={20} strokeWidth={1.5} className="search__icon" aria-hidden="true" />
      <input className="search__input" type="search" placeholder="Search" value={value} onChange={(e) => onChange?.(e.target.value)} aria-label="Search" />
    </label>
  );
}
