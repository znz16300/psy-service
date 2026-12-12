import { useMemo, useState } from 'react'
import AddButton from '../components/AddButton'
import Lightbox from '../components/Lightbox'
import SectionHead from '../components/SectionHead'
import { NO_ALBUM, albumsOf, galleryConfig, useGallery } from '../gallery'
import { formatDate } from '../sheets'
import type { Section } from '../site'

/** Скільки фото показувати за один раз. */
const STEP = 24

export default function GalleryPage({ section }: { section: Section }) {
  const { loading, photos } = useGallery()
  const [album, setAlbum] = useState('')
  const [limit, setLimit] = useState(STEP)
  const [viewer, setViewer] = useState<number | null>(null)
  const formUrl = galleryConfig.googleFormUrl?.trim()

  const albums = useMemo(() => albumsOf(photos), [photos])
  const filtered = useMemo(
    () => (album ? photos.filter((p) => (p.album || NO_ALBUM) === album) : photos),
    [photos, album],
  )
  const shown = filtered.slice(0, limit)

  return (
    <section className="container block">
      <SectionHead section={section} text={galleryConfig.intro || section.text} />
      <div className="events-head">
        <h2 className="events__heading">
          {album || 'Усі фото'} <span className="events__count">· {filtered.length}</span>
        </h2>
        {formUrl && <AddButton href={formUrl}>+ Додати фото</AddButton>}
      </div>
      {galleryConfig.notice && <p className="notice">{galleryConfig.notice}</p>}

      {albums.length > 1 && (
        <div className="chips" role="group" aria-label="Альбоми">
          <button type="button" className={`chip ${!album ? 'chip--on' : ''}`} aria-pressed={!album} onClick={() => { setAlbum(''); setLimit(STEP) }}>
            Усі <span className="chip__count">{photos.length}</span>
          </button>
          {albums.map((a) => (
            <button
              key={a}
              type="button"
              className={`chip ${album === a ? 'chip--on' : ''}`}
              aria-pressed={album === a}
              onClick={() => { setAlbum(a); setLimit(STEP) }}
            >
              {a} <span className="chip__count">{photos.filter((p) => (p.album || NO_ALBUM) === a).length}</span>
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <p className="notice">Завантаження фото…</p>
      ) : shown.length ? (
        <>
          <ul className="gallery">
            {shown.map((p, i) => (
              <li key={`${p.media.url}-${i}`}>
                <button type="button" className="gallery__tile" onClick={() => setViewer(i)} aria-label={p.caption ? `Відкрити фото: ${p.caption}` : 'Відкрити фото'}>
                  <img
                    src={p.media.thumb}
                    alt={p.caption}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      const li = e.currentTarget.closest('li')
                      if (li) li.style.display = 'none'
                    }}
                  />
                  {(p.caption || p.date) && (
                    <span className="gallery__cap">
                      {p.caption}
                      {p.date && <small>{formatDate(p.date)}</small>}
                    </span>
                  )}
                </button>
              </li>
            ))}
          </ul>
          {filtered.length > shown.length && (
            <p className="center">
              <button type="button" className="btn btn--dark" onClick={() => setLimit(limit + STEP)}>
                Показати ще
              </button>
            </p>
          )}
        </>
      ) : (
        <p className="notice">
          Фото поки немає.
          {formUrl ? ' Поділіться світлиною через кнопку «Додати фото».' : ' Додайте файли в теку content/gallery/ (див. docs/forms.md).'}
        </p>
      )}

      {viewer !== null && (
        <Lightbox items={shown.map((p) => p.media)} start={viewer} title={section.title} onClose={() => setViewer(null)} />
      )}
    </section>
  )
}
