import { useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import AddButton from '../components/AddButton'
import Pagination from '../components/Pagination'
import PostList from '../components/PostList'
import SectionHead from '../components/SectionHead'
import { allTopics, postsConfig, topicById, usePosts } from '../posts'
import { prefilledFormUrl } from '../sheets'
import type { Section } from '../site'

/** Скільки дописів на одній сторінці. */
const PER_PAGE = 10

export default function PostsPage({ section }: { section: Section }) {
  const { loading, posts } = usePosts()
  const [params, setParams] = useSearchParams()
  const [openKey, setOpenKey] = useState<string | null>(null)
  const top = useRef<HTMLDivElement>(null)
  const formUrl = postsConfig.googleFormUrl?.trim()

  // Тема й сторінка — в адресі (#/posts?topic=stress&page=2): працюють «Назад» і посилання.
  const topicId = params.get('topic') ?? ''
  const topics = allTopics().filter((t) => posts.some((p) => p.topic === t.id) || postsConfig.topics.some((c) => c.id === t.id))
  const topic = topicId ? topicById(topicId) : null
  const filtered = topicId ? posts.filter((p) => p.topic === topicId) : posts
  const pages = Math.max(1, Math.ceil(filtered.length / PER_PAGE))
  const page = Math.min(pages, Math.max(1, Number(params.get('page')) || 1))
  const shown = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE)

  const update = (next: { topic?: string; page?: number }) => {
    const t = next.topic ?? topicId
    const p = next.page ?? 1
    const q: Record<string, string> = {}
    if (t) q.topic = t
    if (p > 1) q.page = String(p)
    setParams(q)
    setOpenKey(null)
    top.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <section className="container block">
      <SectionHead section={section} text={postsConfig.intro || section.text} />
      <div className="events-head" ref={top}>
        <h2 className="events__heading">{topic ? `${topic.icon ?? ''} ${topic.title}` : 'Усі теми'}</h2>
        {formUrl && (
          <AddButton href={prefilledFormUrl(formUrl, postsConfig.topicEntryId, topic?.title)}>+ Додати допис</AddButton>
        )}
      </div>
      {topic?.text && <p className="muted">{topic.text}</p>}

      <div className="chips" role="group" aria-label="Теми дописів">
        <button type="button" className={`chip ${!topicId ? 'chip--on' : ''}`} aria-pressed={!topicId} onClick={() => update({ topic: '', page: 1 })}>
          Усі <span className="chip__count">{posts.length}</span>
        </button>
        {topics.map((t) => (
          <button
            key={t.id}
            type="button"
            className={`chip ${topicId === t.id ? 'chip--on' : ''}`}
            aria-pressed={topicId === t.id}
            onClick={() => update({ topic: t.id, page: 1 })}
          >
            {t.icon && <span aria-hidden>{t.icon}</span>} {t.title}{' '}
            <span className="chip__count">{posts.filter((p) => p.topic === t.id).length}</span>
          </button>
        ))}
      </div>

      {loading ? (
        <p className="notice">Завантаження дописів…</p>
      ) : shown.length ? (
        <>
          <PostList posts={shown} showTopic={!topicId} openKey={openKey} onOpenChange={setOpenKey} />
          <Pagination page={page} pages={pages} onPage={(p) => update({ page: p })} label="Сторінки дописів" />
        </>
      ) : (
        <p className="notice">
          {topicId ? 'За цією темою дописів поки немає.' : 'Дописів поки немає.'}
          {formUrl ? ' Запропонуйте свій через кнопку «Додати допис».' : ''}
        </p>
      )}
    </section>
  )
}
