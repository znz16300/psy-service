// Тести розділу «Тести».
// Кожен тест — окремий файл content/tests/<id>.json. Сайт підхоплює всі файли
// з цієї теки автоматично, тож щоб додати тест, достатньо покласти новий файл.
// Формат описано в docs/tests.md.
import selfData from '../content/tests.json'

export interface Scale {
  id: string
  title: string
  text?: string
  /** (необов'язково) приклади для підказки під результатом */
  examples?: string[]
}

export interface Answer {
  text: string
  value: number
}

export interface Option {
  text: string
  /** Шкала, до якої додається 1 бал, якщо обрано цей варіант */
  scale: string
}

export interface Question {
  /** Текст запитання (для тестів з парами можна не вказувати) */
  text?: string
  /** Варіанти «обери одне з двох»: кожен варіант дає бал своїй шкалі */
  options?: Option[]
  /** Шкала, до якої йде бал за відповідь (для тестів зі спільними відповідями) */
  scale?: string
  /** Зворотне запитання: «Так» рахується як «Ні» і навпаки */
  reverse?: boolean
}

export interface Profile {
  title: string
  /** Умови: для кожної шкали "high" (≥ 50%) або "low" (< 50%) */
  when: Record<string, 'high' | 'low'>
  text: string
}

export interface Band {
  /** Верхня межа загального відсотка (включно): 33, 66, 100 */
  max: number
  title: string
  text: string
}

export interface SelfTest {
  id: string
  order: number
  title: string
  subtitle?: string
  short: string
  duration?: string
  instruction?: string
  /** Спільне запитання для тестів з парами */
  prompt?: string
  /** Спільні варіанти відповідей для всіх запитань */
  answers?: Answer[]
  /** Скільки найвищих шкал показувати в результаті (0 — не виділяти) */
  showTop?: number
  /** Скласти код із перших літер найвищих шкал (як у Голланда) */
  codeFromTop?: boolean
  scales: Scale[]
  profiles?: Profile[]
  /** Рівні за загальним відсотком усіх шкал (для тестів «рівень стресу» тощо) */
  bands?: Band[]
  note?: string
  questions: Question[]
}

const files = import.meta.glob<{ default: SelfTest }>('../content/tests/*.json', { eager: true })

export const tests: SelfTest[] = Object.values(files)
  .map((m) => m.default)
  .sort((a, b) => a.order - b.order)

export function findTest(id: string | undefined) {
  return tests.find((t) => t.id === id)
}

export interface SelfPageContent {
  intro: string
  /** Три «кроки» над списком тестів (необов'язково) */
  formula?: { title: string; text: string }[]
  tips: string[]
  resources: { title: string; url: string; text: string }[]
  psychologist: { title: string; text: string }
}

export const selfContent: SelfPageContent = selfData

/** Відповіді: номер запитання → номер обраного варіанта */
export type Responses = number[]

export interface ScaleResult {
  scale: Scale
  score: number
  max: number
  /** 0–100 */
  percent: number
}

export interface TestResult {
  test: SelfTest
  scales: ScaleResult[]
  /** Шкали, відсортовані від найвищої */
  ranked: ScaleResult[]
  top: ScaleResult[]
  code?: string
  profile?: Profile
  /** Загальний відсоток за всіма шкалами */
  overall: number
}

function answerValues(test: SelfTest) {
  const values = (test.answers ?? []).map((a) => a.value)
  return { min: Math.min(...values), max: Math.max(...values) }
}

export function scoreTest(test: SelfTest, responses: Responses): TestResult {
  const score: Record<string, number> = {}
  const max: Record<string, number> = {}
  for (const s of test.scales) {
    score[s.id] = 0
    max[s.id] = 0
  }
  const range = answerValues(test)

  test.questions.forEach((q, i) => {
    const choice = responses[i]
    if (q.options) {
      q.options.forEach((o) => (max[o.scale] += 1))
      const picked = q.options[choice]
      if (picked) score[picked.scale] += 1
    } else if (q.scale && test.answers) {
      max[q.scale] += range.max - range.min
      const answer = test.answers[choice]
      if (answer) {
        const v = q.reverse ? range.max - answer.value : answer.value - range.min
        score[q.scale] += v
      }
    }
  })

  const scales = test.scales.map((s) => ({
    scale: s,
    score: score[s.id],
    max: max[s.id],
    percent: max[s.id] ? Math.round((score[s.id] / max[s.id]) * 100) : 0,
  }))
  const ranked = [...scales].sort((a, b) => b.score / (b.max || 1) - a.score / (a.max || 1))
  const top = ranked.slice(0, test.showTop ?? 0)
  const code = test.codeFromTop ? top.map((r) => r.scale.id).join('') : undefined
  const profile = test.profiles?.find((p) =>
    Object.entries(p.when).every(([id, level]) => {
      const r = scales.find((x) => x.scale.id === id)
      if (!r) return false
      return level === 'high' ? r.percent >= 50 : r.percent < 50
    }),
  )
  const totalMax = scales.reduce((a, r) => a + r.max, 0)
  const overall = totalMax ? Math.round((scales.reduce((a, r) => a + r.score, 0) / totalMax) * 100) : 0
  const band = test.bands?.find((b) => overall <= b.max)
  return { test, scales, ranked, top, code, profile: profile ?? (band && { title: band.title, when: {}, text: band.text }), overall }
}

// Збереження результатів у браузері учня (нікуди не надсилаються)

const STORAGE_KEY = 'psy-test-results'

export interface SavedResult {
  responses: Responses
  date: string
}

export function loadSaved(): Record<string, SavedResult> {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}')
  } catch {
    return {}
  }
}

export function saveResult(testId: string, responses: Responses) {
  const all = loadSaved()
  all[testId] = { responses, date: new Date().toISOString() }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(all))
  } catch {
    /* приватний режим браузера: результат не зберігається, але тест працює */
  }
}

export function clearResults() {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    /* нічого очищати */
  }
}

/** Збережені результати, перераховані за поточними файлами тестів */
export function savedResults(): { result: TestResult; date: string }[] {
  const all = loadSaved()
  return tests
    .filter((t) => all[t.id] && all[t.id].responses.length === t.questions.length)
    .map((t) => ({ result: scoreTest(t, all[t.id].responses), date: all[t.id].date }))
}
