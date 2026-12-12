import { useParams } from 'react-router-dom'
import { sectionById, type Section } from '../site'
import { pagesOf } from '../contentPages'
import NotFoundPage from './NotFoundPage'
import TestsPage from './TestsPage'
import PostsPage from './PostsPage'
import GalleryPage from './GalleryPage'
import { Link } from 'react-router-dom'
import SectionHead from '../components/SectionHead'
import PsychologistCard from '../components/PsychologistCard'
import HotlineList from '../components/HotlineList'
import SectionPosts from '../components/SectionPosts'

// Сторінка розділу. Що саме показати, залежить від "type" розділу в content/site.json:
//   pages (за замовчуванням), help → шапка + картки сторінок із content/pages/<id розділу>/
//   tests → тести; posts → дописи за темами; gallery → фотогалерея
export default function SectionPage() {
  const { sectionId } = useParams()
  const section = sectionById(sectionId)
  if (!section) return <NotFoundPage />
  switch (section.type) {
    case 'tests':
      return <TestsPage section={section} />
    case 'posts':
      return <PostsPage section={section} />
    case 'gallery':
      return <GalleryPage section={section} />
    default:
      return <PagesSection section={section} />
  }
}

function PagesSection({ section }: { section: Section }) {
  const pages = pagesOf(section.id)
  return (
    <section className="container block">
      <SectionHead section={section} />
      {section.type === 'help' && (
        <>
          <div className="notice notice--alert">
            <strong>Якщо є загроза життю чи здоров'ю — телефонуйте 112.</strong> Інші лінії допомоги нижче безкоштовні й
            конфіденційні.
          </div>
          <HotlineList />
        </>
      )}
      {section.psychologist && <PsychologistCard />}
      {pages.length === 0 ? (
        section.type !== 'help' && <div className="notice">Матеріали цього розділу скоро з'являться.</div>
      ) : (
        <>
          {section.type === 'help' && <h2 className="block__title block__title--sub">Що робити</h2>}
          <div className="cards cards--pages">
            {pages.map((p, i) => (
              <Link
                key={p.id}
                to={`/${section.id}/${p.id}`}
                className="card reveal"
                style={{ animationDelay: `${100 + i * 60}ms` }}
              >
                {p.image && <img className="card__cover" src={p.image} alt="" loading="lazy" />}
                <h3 className="card__title">{p.title}</h3>
                {p.description && <p className="card__text">{p.description}</p>}
                <span className="card__more">Читати →</span>
              </Link>
            ))}
          </div>
        </>
      )}
      <SectionPosts section={section} />
    </section>
  )
}
