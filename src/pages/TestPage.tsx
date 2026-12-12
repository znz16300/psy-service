import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import type { Section } from '../site'
import { findTest, loadSaved, saveResult, scoreTest, type Responses } from '../tests'
import TestResultView from '../components/TestResultView'
import NotFoundPage from './NotFoundPage'
import '../styles/self.css'

export default function TestPage({ section }: { section: Section }) {
  const { pageId: testId } = useParams()
  const test = findTest(testId)
  const [responses, setResponses] = useState<Responses>(() => {
    if (!test) return []
    const saved = loadSaved()[test.id]
    return saved && saved.responses.length === test.questions.length ? saved.responses : []
  })
  const [current, setCurrent] = useState(0)
  const [finished, setFinished] = useState(
    () => !!test && responses.length === test.questions.length,
  )

  if (!test) return <NotFoundPage />

  const total = test.questions.length
  const question = test.questions[current]
  const choices = question.options ?? test.answers ?? []

  function choose(index: number) {
    const next = [...responses]
    next[current] = index
    setResponses(next)
    if (current + 1 < total) {
      setCurrent(current + 1)
    } else if (next.filter((v) => v !== undefined).length === total) {
      saveResult(test!.id, next)
      setFinished(true)
      window.scrollTo(0, 0)
    }
  }

  function restart() {
    setResponses([])
    setCurrent(0)
    setFinished(false)
  }

  return (
    <section className="container block self-test">
      <p className="breadcrumbs">
        <Link to="/">Головна</Link> / <Link to={`/${section.id}`}>{section.title}</Link> / {test.title}
      </p>
      <h1 className="block__title">{test.title}</h1>
      {test.subtitle && <p className="self-test__subtitle">{test.subtitle}</p>}

      {finished ? (
        <>
          <h2>Твій результат</h2>
          <TestResultView result={scoreTest(test, responses)} />
          <div className="self-actions">
            <Link to={`/${section.id}`} className="self-btn self-btn--primary">
              До всіх тестів і результатів
            </Link>
            <button className="self-btn" onClick={restart}>
              Пройти ще раз
            </button>
          </div>
        </>
      ) : (
        <>
          {current === 0 && test.instruction && <div className="notice">{test.instruction}</div>}
          <div className="quiz">
            <div className="quiz__progress" aria-hidden>
              <span style={{ width: `${(current / total) * 100}%` }} />
            </div>
            <p className="quiz__counter">
              Запитання {current + 1} з {total}
            </p>
            <h2 className="quiz__question" key={current}>
              {question.text ?? test.prompt}
            </h2>
            <div className={`quiz__choices ${question.options ? 'quiz__choices--pair' : ''}`}>
              {choices.map((c, i) => (
                <button
                  key={c.text}
                  className={`quiz__choice ${responses[current] === i ? 'quiz__choice--active' : ''}`}
                  onClick={() => choose(i)}
                >
                  {c.text}
                </button>
              ))}
            </div>
            <div className="quiz__nav">
              <button
                className="self-btn"
                disabled={current === 0}
                onClick={() => setCurrent(current - 1)}
              >
                ← Назад
              </button>
            </div>
          </div>
        </>
      )}
    </section>
  )
}
