import { Link } from 'react-router-dom'
import type { Section } from '../site'
import Illustration from './Illustration'

interface Props {
  section: Section
  /** Свій вступний текст замість section.text */
  text?: string
}

/** Верх сторінки розділу: «хлібні крихти», заголовок, опис і малюнок. */
export default function SectionHead({ section, text }: Props) {
  return (
    <>
      <p className="breadcrumbs">
        <Link to="/">Головна</Link> / {section.title}
      </p>
      <div className="section-head">
        <div>
          <h1 className="block__title">
            <span aria-hidden>{section.icon}</span> {section.title}
          </h1>
          <p>{text ?? section.text}</p>
        </div>
        {section.image && <Illustration src={section.image} className="section-head__art" />}
      </div>
    </>
  )
}
