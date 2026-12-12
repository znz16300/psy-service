import data from '../content/site.json'

/**
 * Розділ сайту. Тип визначає, що показує сторінка розділу:
 *  pages (за замовчуванням) — картки сторінок із теки content/pages/<id>/
 *  tests   — тести (content/tests/*.json)
 *  posts   — дописи за темами (Google Форма + content/posts.json)
 *  gallery — фотогалерея (Google Форма + тека content/gallery/)
 *  help    — гарячі лінії + сторінки з теки content/pages/<id>/
 */
export type SectionType = 'pages' | 'tests' | 'posts' | 'gallery' | 'help'

export interface Section {
  id: string
  type: SectionType
  icon: string
  title: string
  /** Коротка назва для меню (якщо порожньо — title) */
  menu: string
  text: string
  /** Шлях до малюнка в теці public/, наприклад illustrations/students.svg */
  image?: string
  /** Показати на сторінці розділу картку психолога */
  psychologist: boolean
  /** id тем дописів, які показуються внизу сторінки розділу */
  topics: string[]
}

export interface Step {
  title: string
  text: string
}

export interface HeroButton {
  text: string
  /** id розділу або адреса сторінки, наприклад "tests" чи "about/yak-zvernutysya" */
  link: string
}

export interface Hotline {
  number: string
  /** Додатковий номер (наприклад, безкоштовний із міського телефону) */
  alt?: string
  title: string
  text: string
  hours?: string
  /** Показувати в підвалі й на головній */
  featured?: boolean
}

export interface PsychologistInfo {
  title: string
  name: string
  role: string
  photo?: string
  text: string
  office?: string
  schedule?: string
  phone?: string
  email?: string
  telegram?: string
}

export interface SiteConfig {
  schoolName: string
  siteTitle: string
  heroEyebrow: string
  heroTitle: string
  heroText: string
  heroImage?: string
  heroButtons: HeroButton[]
  psychologist: PsychologistInfo
  hotlines: Hotline[]
  sections: Section[]
  stepsTitle: string
  steps: Step[]
  contacts: string
}

// Файл редагують вручну, тож поля, яких бракує, отримують значення за замовчуванням,
// а не ламають збірку
const raw = data as unknown as Partial<Omit<SiteConfig, 'sections'>> & { sections?: Partial<Section>[] }

const TYPES: SectionType[] = ['pages', 'tests', 'posts', 'gallery', 'help']

export const site: SiteConfig = {
  schoolName: raw.schoolName ?? '',
  siteTitle: raw.siteTitle ?? '',
  heroEyebrow: raw.heroEyebrow ?? raw.schoolName ?? '',
  heroTitle: raw.heroTitle ?? '',
  heroText: raw.heroText ?? '',
  heroImage: raw.heroImage,
  heroButtons: raw.heroButtons ?? [],
  psychologist: {
    title: 'Ваш психолог',
    name: '',
    role: '',
    text: '',
    ...raw.psychologist,
  },
  hotlines: raw.hotlines ?? [],
  sections: (raw.sections ?? [])
    .filter((s) => !!s && !!s.id)
    .map((s) => {
      const id = s.id as string
      const title = s.title ?? id
      return {
      id,
      type: TYPES.includes(s.type as SectionType) ? (s.type as SectionType) : 'pages',
      icon: s.icon ?? '📄',
      title,
      menu: s.menu || title,
      text: s.text ?? '',
      image: s.image,
      psychologist: !!s.psychologist,
      topics: s.topics ?? [],
      }
    }),
  stepsTitle: raw.stepsTitle ?? '',
  steps: raw.steps ?? [],
  contacts: raw.contacts ?? '',
}

export const sectionById = (id: string | undefined) => site.sections.find((s) => s.id === id)
export const sectionByType = (type: SectionType) => site.sections.find((s) => s.type === type)
