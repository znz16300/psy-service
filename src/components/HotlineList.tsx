import { site, type Hotline } from '../site'

const telHref = (v: string) => `tel:${v.replace(/[^\d+]/g, '')}`

interface Props {
  /** Лише головні номери (для головної сторінки) */
  featuredOnly?: boolean
}

function HotlineCard({ h }: { h: Hotline }) {
  return (
    <li className="hotline">
      <a className="hotline__number" href={telHref(h.number)}>
        {h.number}
      </a>
      {h.alt && (
        <a className="hotline__alt" href={telHref(h.alt)}>
          або {h.alt}
        </a>
      )}
      <h3 className="hotline__title">{h.title}</h3>
      <p className="hotline__text">{h.text}</p>
      {h.hours && <p className="hotline__hours">{h.hours}</p>}
    </li>
  )
}

/** Номери телефонів гарячих ліній (з content/site.json). Натискання на номер на телефоні починає дзвінок. */
export default function HotlineList({ featuredOnly = false }: Props) {
  const list = featuredOnly ? site.hotlines.filter((h) => h.featured) : site.hotlines
  if (!list.length) return null
  return (
    <ul className="hotlines">
      {list.map((h) => (
        <HotlineCard key={h.number} h={h} />
      ))}
    </ul>
  )
}
