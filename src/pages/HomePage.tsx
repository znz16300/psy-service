import { Link } from 'react-router-dom'
import { sectionByType, site } from '../site'
import Illustration from '../components/Illustration'
import PsychologistCard from '../components/PsychologistCard'
import HotlineList from '../components/HotlineList'
import PostList from '../components/PostList'
import { usePosts } from '../posts'
import { useGallery } from '../gallery'
import Lightbox from '../components/Lightbox'
import { useState } from 'react'

function LatestPosts() {
  const { posts } = usePosts()
  const section = sectionByType('posts')
  if (!posts.length || !section) return null
  return (
    <section className="container block">
      <h2 className="block__title">Останні дописи</h2>
      <PostList posts={posts.slice(0, 3)} />
      <Link to={`/${section.id}`} className="card__more">
        Усі дописи →
      </Link>
    </section>
  )
}

function LatestPhotos() {
  const { photos } = useGallery()
  const section = sectionByType('gallery')
  const [viewer, setViewer] = useState<number | null>(null)
  const shown = photos.slice(0, 6)
  if (!shown.length || !section) return null
  return (
    <section className="container block">
      <h2 className="block__title">З фотогалереї</h2>
      <ul className="gallery gallery--strip">
        {shown.map((p, i) => (
          <li key={`${p.media.url}-${i}`}>
            <button type="button" className="gallery__tile" onClick={() => setViewer(i)} aria-label="Відкрити фото">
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
            </button>
          </li>
        ))}
      </ul>
      <Link to={`/${section.id}`} className="card__more">
        Уся галерея →
      </Link>
      {viewer !== null && (
        <Lightbox items={shown.map((p) => p.media)} start={viewer} title={section.title} onClose={() => setViewer(null)} />
      )}
    </section>
  )
}

export default function HomePage() {
  const helpSection = sectionByType('help')
  return (
    <>
      <section className="hero">
        <div className="container hero__wrap">
          <div className="hero__inner reveal">
            <p className="hero__eyebrow">{site.heroEyebrow}</p>
            <h1 className="hero__title">{site.heroTitle}</h1>
            <p className="hero__text">{site.heroText}</p>
            <div className="hero__actions">
              {site.heroButtons.map((b, i) => (
                <Link key={b.link} to={`/${b.link}`} className={`btn ${i === 0 ? 'btn--primary' : 'btn--ghost'}`}>
                  {b.text}
                </Link>
              ))}
            </div>
          </div>
          {site.heroImage && <Illustration src={site.heroImage} className="hero__art hero__art--anim" />}
        </div>
      </section>

      <section className="container block">
        <PsychologistCard withButton />
      </section>

      <section className="container block">
        <h2 className="block__title">Розділи сайту</h2>
        <div className="cards">
          {site.sections.map((s, i) => (
            <Link
              key={s.id}
              to={`/${s.id}`}
              className="card reveal"
              style={{ animationDelay: `${150 + i * 70}ms` }}
            >
              {s.image ? (
                <span className="card__media">
                  <Illustration src={s.image} />
                </span>
              ) : (
                <span className="card__icon" aria-hidden>{s.icon}</span>
              )}
              <h3 className="card__title">{s.title}</h3>
              <p className="card__text">{s.text}</p>
              <span className="card__more">Перейти →</span>
            </Link>
          ))}
        </div>
      </section>

      <LatestPosts />
      <LatestPhotos />

      {site.steps.length > 0 && (
        <section className="container block">
          <h2 className="block__title">{site.stepsTitle}</h2>
          <ol className="steps">
            {site.steps.map((step, i) => (
              <li key={step.title} className="step reveal" style={{ animationDelay: `${450 + i * 100}ms` }}>
                <span className="step__num">{i + 1}</span>
                <div>
                  <h3 className="step__title">{step.title}</h3>
                  <p className="step__text">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}

      <section className="container block">
        <h2 className="block__title">Телефони допомоги</h2>
        <HotlineList featuredOnly />
        {helpSection && (
          <Link to={`/${helpSection.id}`} className="card__more">
            Усі номери й що робити →
          </Link>
        )}
      </section>
    </>
  )
}
