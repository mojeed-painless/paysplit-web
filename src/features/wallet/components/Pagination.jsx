import { ChevronLeft, ChevronRight } from 'lucide-react';
import './ui.css';

function getPages(page, totalPages) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const pages = [1];
  if (page > 3) pages.push('start-ellipsis');
  for (let number = Math.max(2, page - 1); number <= Math.min(totalPages - 1, page + 1); number += 1) {
    pages.push(number);
  }
  if (page < totalPages - 2) pages.push('end-ellipsis');
  pages.push(totalPages);
  return pages;
}

export default function Pagination({ page = 1, totalPages = 1, onChange }) {
  const pages = getPages(page, Math.max(1, totalPages));
  return (
    <nav className="pagination" aria-label="Pagination">
      <button
        type="button"
        className="pagination__arrow pagination__arrow--prev"
        aria-label="Previous page"
        disabled={page <= 1}
        onClick={() => onChange?.(page - 1)}
      >
        <ChevronLeft size={16} />
      </button>
      {pages.map((number) =>
        typeof number !== 'number' ? (
          <span key={number} className="pagination__ellipsis">...</span>
        ) : (
          <button
            type="button"
            key={number}
            className={`pagination__page${number === page ? ' pagination__page--active' : ''}`}
            aria-current={number === page ? 'page' : undefined}
            onClick={() => onChange?.(number)}
          >
            {number}
          </button>
        )
      )}
      <button
        type="button"
        className="pagination__arrow pagination__arrow--next"
        aria-label="Next page"
        disabled={page >= totalPages}
        onClick={() => onChange?.(page + 1)}
      >
        <ChevronRight size={18} />
      </button>
    </nav>
  );
}
