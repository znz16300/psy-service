import type { TestResult } from '../tests'

interface Props {
  result: TestResult
  /** Короткий вигляд для картки «Мій профіль» */
  compact?: boolean
}

export default function TestResultView({ result, compact = false }: Props) {
  const { test, top, code, profile } = result
  // Якщо найвищих шкал не виділяємо, показуємо шкали в порядку з файлу
  const ranked = test.showTop ? result.ranked : result.scales
  const topIds = new Set(top.map((r) => r.scale.id))
  const detailed = compact ? [] : top

  return (
    <div className="result">
      {test.bands && !compact && (
        <p className="result__code">
          Загальний рівень: <strong>{result.overall}%</strong>
        </p>
      )}
      {code && (
        <p className="result__code">
          Твій код: <strong>{code}</strong>
        </p>
      )}
      {profile && (
        <div className="result__profile">
          <h3 className="result__profile-title">{profile.title}</h3>
          {!compact && <p>{profile.text}</p>}
        </div>
      )}

      <ul className="bars">
        {ranked.map((r) => (
          <li key={r.scale.id} className={`bar ${topIds.has(r.scale.id) ? 'bar--top' : ''}`}>
            <span className="bar__label">{r.scale.title}</span>
            <span className="bar__track" aria-hidden>
              <span className="bar__fill" style={{ width: `${Math.max(r.percent, 2)}%` }} />
            </span>
            <span className="bar__value">{r.percent}%</span>
          </li>
        ))}
      </ul>

      {compact && top.length > 0 && (
        <p className="result__summary">
          Найсильніше: {top.map((r) => r.scale.title).join(', ')}.
        </p>
      )}

      {!compact && !test.showTop &&
        ranked.map((r) =>
          r.scale.text ? (
            <p key={r.scale.id} className="result__scale-note">
              <strong>{r.scale.title}: {r.percent}%.</strong> {r.scale.text}
            </p>
          ) : null,
        )}

      {detailed.length > 0 && (
        <div className="result__details">
          {detailed.map((r, i) => (
            <article key={r.scale.id} className="result__item">
              <h3>
                {i + 1}. {r.scale.title}
              </h3>
              {r.scale.text && <p>{r.scale.text}</p>}
              {r.scale.examples && r.scale.examples.length > 0 && (
                <p className="result__professions">
                  <span>Що може допомогти: </span>
                  {r.scale.examples.join('; ')}
                </p>
              )}
            </article>
          ))}
        </div>
      )}

      {!compact && test.note && <p className="result__note">{test.note}</p>}
    </div>
  )
}
