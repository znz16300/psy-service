interface Props {
  page: number
  pages: number
  onPage: (page: number) => void
  label?: string
}

/** Номери сторінок для показу: 1 … 4 5 6 … 12 (поточна з сусідами, перша й остання). */
function pageList(page: number, pages: number): (number | '…')[] {
  if (pages <= 7) return Array.from({ length: pages }, (_, i) => i + 1)
  const keep = new Set([1, pages, page - 1, page, page + 1].filter((p) => p >= 1 && p <= pages))
  const sorted = [...keep].sort((a, b) => a - b)
  const out: (number | '…')[] = []
  sorted.forEach((p, i) => {
    const prev = sorted[i - 1]
    if (prev !== undefined && p - prev === 2) out.push(prev + 1)
    else if (prev !== undefined && p - prev > 2) out.push('…')
    out.push(p)
  })
  return out
}

export default function Pagination({ page, pages, onPage, label = 'Сторінки' }: Props) {
  if (pages <= 1) return null
  return (
    <nav className="pagination" aria-label={label}>
      <button type="button" className="pagination__btn" disabled={page === 1} onClick={() => onPage(page - 1)} aria-label="Попередня сторінка">
        ‹
      </button>
      {pageList(page, pages).map((p, i) =>
        p === '…' ? (
          <span key={`gap-${i}`} className="pagination__gap">…</span>
        ) : (
          <button
            key={p}
            type="button"
            className={`pagination__btn ${p === page ? 'pagination__btn--on' : ''}`}
            aria-current={p === page ? 'page' : undefined}
            onClick={() => onPage(p)}
          >
            {p}
          </button>
        ),
      )}
      <button type="button" className="pagination__btn" disabled={page === pages} onClick={() => onPage(page + 1)} aria-label="Наступна сторінка">
        ›
      </button>
    </nav>
  )
}
