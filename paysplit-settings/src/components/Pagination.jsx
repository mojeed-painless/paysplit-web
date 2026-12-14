import { ChevronLeft, ChevronRight } from 'lucide-react';
import './ui.css';

const PAGES = [1, 2, 3, 4, 5, '...', 10];

export default function Pagination({ page = 1, onChange }) {
  return (
    <nav className="pagination" aria-label="Pagination">
      <button className="pagination__arrow pagination__arrow--prev" aria-label="Previous page" disabled={page === 1}><ChevronLeft size={16} /></button>
      {PAGES.map((p, i) =>
        p === '...' ? (
          <span key={i} className="pagination__ellipsis">...</span>
        ) : (
          <button key={p} className={`pagination__page${p === page ? ' pagination__page--active' : ''}`} aria-current={p === page ? 'page' : undefined} onClick={() => onChange?.(p)}>{p}</button>
        )
      )}
      <button className="pagination__arrow pagination__arrow--next" aria-label="Next page"><ChevronRight size={18} /></button>
    </nav>
  );
}
