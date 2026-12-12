import { Link } from 'react-router-dom'
import PostList from './PostList'
import AddButton from './AddButton'
import { postsConfig, topicById, usePosts } from '../posts'
import { prefilledFormUrl } from '../sheets'
import { sectionByType, type Section } from '../site'

/** Дописи на теми, прив'язані до розділу (поле "topics" у content/site.json). */
export default function SectionPosts({ section }: { section: Section }) {
  const { posts, loading } = usePosts()
  if (!section.topics.length) return null
  const mine = posts.filter((p) => section.topics.includes(p.topic))
  const postsSection = sectionByType('posts')
  const formUrl = postsConfig.googleFormUrl?.trim()
  const firstTopic = topicById(section.topics[0])

  if (loading || (!mine.length && !formUrl)) return null
  return (
    <section className="block">
      <div className="events-head">
        <h2 className="block__title">Дописи за темами</h2>
        {formUrl && (
          <AddButton href={prefilledFormUrl(formUrl, postsConfig.topicEntryId, firstTopic.title)}>
            + Додати допис
          </AddButton>
        )}
      </div>
      {mine.length ? (
        <>
          <PostList posts={mine.slice(0, 5)} />
          {postsSection && (
            <Link to={`/${postsSection.id}?topic=${section.topics[0]}`} className="card__more">
              Усі дописи →
            </Link>
          )}
        </>
      ) : (
        <p className="notice">Дописів на ці теми поки немає. Станьте першими: запропонуйте свій!</p>
      )}
    </section>
  )
}
