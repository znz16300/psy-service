import { Link } from 'react-router-dom'
import { site } from '../site'

const telHref = (v: string) => `tel:${v.replace(/[^\d+]/g, '')}`
const telegramHref = (v: string) => (/^https?:/.test(v) ? v : `https://t.me/${v.replace(/^@/, '')}`)

interface Props {
  /** Показати кнопку «Як звернутися» (на головній) */
  withButton?: boolean
}

/** Картка психолога: фото, ім'я, посада й контакти (порожні поля з site.json не показуються). */
export default function PsychologistCard({ withButton = false }: Props) {
  const p = site.psychologist
  const rows: [string, React.ReactNode][] = []
  if (p.office) rows.push(['Кабінет', p.office])
  if (p.schedule) rows.push(['Години прийому', p.schedule])
  if (p.phone) rows.push(['Телефон', <a href={telHref(p.phone)}>{p.phone}</a>])
  if (p.email) rows.push(['E-mail', <a href={`mailto:${p.email}`}>{p.email}</a>])
  if (p.telegram) rows.push(['Telegram', <a href={telegramHref(p.telegram)} target="_blank" rel="noreferrer">{p.telegram}</a>])

  return (
    <section className="psy reveal" aria-label={p.title}>
      {p.photo && <img className="psy__photo" src={`./${p.photo}`} alt={p.name} width={360} height={480} />}
      <div className="psy__body">
        <p className="psy__eyebrow">{p.title}</p>
        <h2 className="psy__name">{p.name}</h2>
        <p className="psy__role">{p.role}</p>
        {p.text && <p className="psy__text">{p.text}</p>}
        {rows.length > 0 && (
          <dl className="psy__contacts">
            {rows.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        )}
        {withButton && (
          <div className="psy__actions">
            {site.heroButtons[0] && (
              <Link className="btn btn--dark" to={`/${site.heroButtons[0].link}`}>
                {site.heroButtons[0].text}
              </Link>
            )}
          </div>
        )}
      </div>
    </section>
  )
}
