import React from 'react';

interface Props {
  currentPage: number;
  lastPage: number;
  onPage: (page: number) => void;
}

const Pagination: React.FC<Props> = ({ currentPage, lastPage, onPage }) => {
  if (lastPage <= 1) return null;

  // Build page window: always show first, last, and up to 3 around current
  const pages: (number | '...')[] = [];
  const delta = 2;
  const left = currentPage - delta;
  const right = currentPage + delta + 1;
  let last = 0;

  for (let i = 1; i <= lastPage; i++) {
    if (i === 1 || i === lastPage || (i >= left && i < right)) {
      if (last && i - last !== 1) pages.push('...');
      pages.push(i);
      last = i;
    }
  }

  return (
    <nav className="pagination" aria-label="Pagination">
      <button
        id="page-prev"
        className="page-btn"
        disabled={currentPage <= 1}
        onClick={() => onPage(currentPage - 1)}
        aria-label="Previous page"
      >
        ← Prev
      </button>

      {pages.map((p, i) =>
        p === '...' ? (
          <span key={`ellipsis-${i}`} style={{ color: 'var(--text-dim)', padding: '0 4px' }}>…</span>
        ) : (
          <button
            key={p}
            id={`page-${p}`}
            className={`page-btn ${p === currentPage ? 'active' : ''}`}
            onClick={() => onPage(p as number)}
            aria-current={p === currentPage ? 'page' : undefined}
          >
            {p}
          </button>
        )
      )}

      <button
        id="page-next"
        className="page-btn"
        disabled={currentPage >= lastPage}
        onClick={() => onPage(currentPage + 1)}
        aria-label="Next page"
      >
        Next →
      </button>
    </nav>
  );
};

export default Pagination;
