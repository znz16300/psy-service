import { useState } from 'react'
import { Link } from 'react-router-dom'
import { site, sectionByType, type Section } from '../site'
import { clearResults, savedResults, selfContent, tests } from '../tests'
import SectionHead from '../components/SectionHead'
import TestResultView from '../components/TestResultView'
import '../styles/self.css'

export default function TestsPage({ section }: { section: Section }) {
  const [results, setResults] = useState(savedResults)
  const done = new Set(results.map((r) => r.result.test.id))
  const about = sectionByType('pages')

  function clear() {
    clearResults()
    setResults([])
  }

  return (
    <>
      <section className="container block no-print">
        <SectionHead section={section} text={selfContent.intro} />
        {selfContent.formula && selfContent.formula.length > 0 && (
          <div className="formula">
            {selfContent.formula.map((f) => (
              <div key={f.title} className="formula__item">
                <span className="formula__title">{f.title}</span>
                <p>{f.text}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="container block no-print">
        <h2 className="block__title">Тести</h2>
        <div className="cards self-tests">
          {tests.map((t) => (
            <Link key={t.id} to={`/${section.id}/${t.id}`} className="card">
              <h3 className="card__title">{t.title}</h3>
              {t.subtitle && <p className="self-tests__subtitle">{t.subtitle}</p>}
              <p className="card__text">{t.short}</p>
              <p className="self-tests__meta">
                {t.questions.length} запитань{t.duration ? ` · ${t.duration}` : ''}
                {done.has(t.id) && <span className="self-tests__done"> · ✓ пройдено</span>}
              </p>
              <span className="card__more">{done.has(t.id) ? 'Переглянути результат →' : 'Пройти тест →'}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="container block profile">
        <h2 className="block__title">Мої результати</h2>
        {results.length === 0 ? (
          <div className="notice no-print">
            Тут з'являться результати тестів, які ти пройдеш. Їх можна буде роздрукувати або зберегти в PDF і
            показати психологу, якщо захочеш обговорити.
          </div>
        ) : (
          <>
            <p className="print-only">
              {site.schoolName} · Психологічна служба · ПІБ, клас: ______________________________
            </p>
            <div className="profile__grid">
              {results.map(({ result, date }) => (
                <article key={result.test.id} className="profile__card">
                  <h3>
                    <Link to={`/${section.id}/${result.test.id}`}>{result.test.title}</Link>
                  </h3>
                  <p className="profile__date">{new Date(date).toLocaleDateString('uk-UA')}</p>
                  <TestResultView result={result} compact />
                </article>
              ))}
            </div>
            <div className="self-actions no-print">
              <button className="self-btn self-btn--primary" onClick={() => window.print()}>
                Роздрукувати або зберегти PDF
              </button>
              <button className="self-btn" onClick={clear}>
                Очистити результати
              </button>
            </div>
          </>
        )}
        <p className="profile__privacy no-print">
          Результати зберігаються лише в цьому браузері й нікуди не надсилаються.
        </p>
      </section>

      <section className="container block no-print">
        <h2 className="block__title">Як читати результати</h2>
        <ul className="tips">
          {selfContent.tips.map((tip) => (
            <li key={tip}>{tip}</li>
          ))}
        </ul>
      </section>

      <section className="container block no-print">
        <h2 className="block__title">Корисні ресурси</h2>
        <ul className="resources">
          {selfContent.resources.map((r) => (
            <li key={r.url}>
              <a href={r.url} target="_blank" rel="noreferrer">
                {r.title}
              </a>
              <span> — {r.text}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="container block no-print">
        <div className="psychologist">
          <h2>{selfContent.psychologist.title}</h2>
          <p>{selfContent.psychologist.text}</p>
          {about && (
            <p>
              <Link to={`/${about.id}/yak-zvernutysya`}>Як звернутися до психолога →</Link>
            </p>
          )}
        </div>
      </section>
    </>
  )
}
