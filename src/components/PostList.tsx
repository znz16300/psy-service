import { useState } from 'react'
import { formatDate, type MediaItem } from '../sheets'
import { postKey, topicById, type Post } from '../posts'
import Lightbox from './Lightbox'

interface Props {
  posts: Post[]
  /** Чип теми можна сховати там, де тема й так зрозуміла */
  showTopic?: boolean
  /** Ключ розгорнутого допису. Якщо не передано, список сам пам'ятає розгорнутий допис. */
  openKey?: string | null
  onOpenChange?: (key: string | null) => void
}

/** Скільки мініатюр показувати у згорнутому дописі. */
const PREVIEW = 4
/** Текст, довший за це, у згорнутому вигляді обрізається. */
const LONG_TEXT = 260

/** Ховає мініатюру, яку не вдалося завантажити (наприклад, файл на Диску закритий). */
const hideBroken = (e: React.SyntheticEvent<HTMLImageElement>) => {
  const tile = e.currentTarget.closest('button')
  if (tile) tile.style.display = 'none'
}

function MediaStrip({ media, limit, onPick }: { media: MediaItem[]; limit?: number; onPick: (i: number) => void }) {
  const shown = limit ? media.slice(0, limit) : media
  const rest = media.length - shown.length
  return (
    <div className="post__media">
      {shown.map((m, i) => (
        <button key={m.url} type="button" className="post__tile" onClick={() => onPick(i)} aria-label={m.kind === 'video' ? 'Переглянути відео' : 'Переглянути фото'}>
          {m.thumb ? (
            <img src={m.thumb} alt="" loading="lazy" referrerPolicy="no-referrer" onError={hideBroken} />
          ) : (
            <span className="post__tile-empty" />
          )}
          {m.kind === 'video' && <span className="post__play" aria-hidden>▶</span>}
          {rest > 0 && i === shown.length - 1 && <span className="post__more-count">+{rest}</span>}
        </button>
      ))}
    </div>
  )
}

/** Тільки http(s)-посилання: інше (javascript: тощо) із таблиці на сайт не потрапляє. */
const safeLink = (u?: string) => (u && /^https?:\/\//i.test(u) ? u : undefined)

export default function PostList({ posts, showTopic = true, openKey, onOpenChange }: Props) {
  const [ownOpen, setOwnOpen] = useState<string | null>(null)
  const open = openKey !== undefined ? openKey : ownOpen
  const setOpen = onOpenChange ?? setOwnOpen
  const [viewer, setViewer] = useState<{ post: Post; index: number } | null>(null)

  return (
    <>
      <ul className="posts">
        {posts.map((p) => {
          const key = postKey(p)
          const expanded = open === key
          const collapsible = p.text.length > LONG_TEXT || p.media.length > PREVIEW
          const topic = topicById(p.topic)
          const link = safeLink(p.link)
          return (
            <li key={key} className={`post ${expanded ? 'post--open' : ''}`}>
              <div className="post__body">
                <p className="post__meta">
                  {showTopic && (
                    <span className="post__topic">
                      {topic.icon && <span aria-hidden>{topic.icon} </span>}
                      {topic.title}
                    </span>
                  )}
                  {p.date && <time dateTime={p.date}>{formatDate(p.date)}</time>}
                  {p.author && <span>{p.author}</span>}
                </p>
                <h3 className="post__title">{p.title}</h3>
                {p.text && (
                  <p className={`post__text ${collapsible && !expanded ? 'post__text--clamp' : ''}`}>{p.text}</p>
                )}
                {p.media.length > 0 && (
                  <MediaStrip
                    media={p.media}
                    limit={expanded ? undefined : PREVIEW}
                    onPick={(index) => setViewer({ post: p, index })}
                  />
                )}
                <div className="post__actions">
                  {collapsible && (
                    <button
                      type="button"
                      className="post__toggle"
                      aria-expanded={expanded}
                      onClick={() => setOpen(expanded ? null : key)}
                    >
                      {expanded ? 'Бачити менше ▲' : 'Бачити більше ▼'}
                    </button>
                  )}
                  {link && (
                    <a className="post__link" href={link} target="_blank" rel="noreferrer">
                      Посилання →
                    </a>
                  )}
                </div>
              </div>
            </li>
          )
        })}
      </ul>
      {viewer && (
        <Lightbox items={viewer.post.media} start={viewer.index} title={viewer.post.title} onClose={() => setViewer(null)} />
      )}
    </>
  )
}
