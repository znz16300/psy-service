// Дописи за темами.
// Джерела: (1) Google Форма «Запропонувати допис» → Google Таблиця → CSV,
// (2) список "posts" у файлі content/posts.json.
// Теми описано в content/posts.json, але нова тема з форми з'явиться й без цього.
// Інструкція: docs/forms.md
import config from '../content/posts.json'
import {
  fetchSheet,
  isApproved,
  normalizeDate,
  photoItem,
  videoItem,
  type MediaItem,
  type Sheet,
} from './sheets'
import { useEffect, useState } from 'react'

export interface Topic {
  id: string
  icon?: string
  title: string
  text?: string
}

export interface Post {
  title: string
  /** id теми */
  topic: string
  /** РРРР-ММ-ДД або порожньо */
  date: string
  author?: string
  text: string
  link?: string
  media: MediaItem[]
}

interface StaticPost {
  title: string
  topic?: string
  date?: string
  author?: string
  text?: string
  link?: string
  photos?: string[]
  videos?: string[]
}

interface PostsConfig {
  intro?: string
  /** Посилання на Google Форму «Запропонувати допис» (кнопка «+ Додати допис») */
  googleFormUrl?: string
  /** Посилання на таблицю відповідей форми, опубліковану як CSV */
  googleSheetCsvUrl?: string
  /** Номер поля «Тема» у формі (entry.123456789), щоб кнопка біля теми заповнювала її сама */
  topicEntryId?: string
  topics: Topic[]
  posts: StaticPost[]
}

export const postsConfig = config as PostsConfig

const slug = (s: string) => encodeURIComponent(s.trim().toLowerCase().replace(/\s+/g, '-'))

/** Теми з файлу + ті, що з'явилися лише в дописах із форми. */
const topicList: Topic[] = [...postsConfig.topics]

function resolveTopic(raw: string | undefined): string {
  const value = (raw ?? '').trim()
  if (!value) return 'other'
  const low = value.toLowerCase()
  const found = topicList.find((t) => t.id.toLowerCase() === low || t.title.toLowerCase() === low)
  if (found) return found.id
  const created: Topic = { id: slug(value), title: value }
  topicList.push(created)
  return created.id
}

export const OTHER_TOPIC: Topic = { id: 'other', icon: '📌', title: 'Інше' }

export function allTopics(): Topic[] {
  return topicList.some((t) => t.id === OTHER_TOPIC.id) ? topicList : [...topicList, OTHER_TOPIC]
}

export function topicById(id: string): Topic {
  return allTopics().find((t) => t.id === id) ?? OTHER_TOPIC
}

const localUrl = (u: string) => (/^(https?:|\/\/|data:|\.)/.test(u) ? u : `./${u.replace(/^\//, '')}`)

const staticPosts = (): Post[] =>
  postsConfig.posts
    .filter((p) => p.title)
    .map((p) => ({
      title: p.title,
      topic: resolveTopic(p.topic),
      date: normalizeDate(p.date ?? '') ?? '',
      author: p.author || undefined,
      text: p.text ?? '',
      link: p.link || undefined,
      media: [...(p.photos ?? []).map((u) => photoItem(localUrl(u))), ...(p.videos ?? []).map(videoItem)],
    }))

function postsFromSheet(sheet: Sheet): Post[] {
  const col = {
    show: sheet.columns(['показ', 'опубл']),
    title: sheet.columns(['заголовок', 'назва'], ['фото', 'відео']),
    topic: sheet.columns(['тема']),
    text: sheet.columns(['текст', 'допис', 'опис'], ['фото', 'відео']),
    author: sheet.columns(['автор', 'підпис']),
    link: sheet.columns(['посилання'], ['фото', 'відео', 'video']),
    // Дата допису: стовпець «Дата…», а якщо його немає або він порожній, — «Позначка часу» форми
    date: [...sheet.columns(['дата']), ...sheet.columns(['позначка часу', 'timestamp'])],
    photos: sheet.columnsWith(['фото']),
    videos: sheet.columnsWith(['відео', 'video']),
  }
  // Модерація: на сайт потрапляють лише рядки, де модератор написав «так» у стовпці «Показати».
  if (!col.show.length) {
    console.warn('У таблиці дописів немає стовпця «Показати», тож жодний допис з неї не публікується.')
    return []
  }
  const list: Post[] = []
  for (const r of sheet.records()) {
    if (!isApproved(r.get(col.show))) continue
    const title = r.get(col.title)
    if (!title) continue
    list.push({
      title,
      topic: resolveTopic(r.get(col.topic)),
      date: normalizeDate(r.get(col.date)) ?? '',
      author: r.get(col.author) || undefined,
      text: r.get(col.text),
      link: r.get(col.link) || undefined,
      media: [...r.urls(col.photos).map((u) => photoItem(u)), ...r.urls(col.videos).map(videoItem)],
    })
  }
  return list
}

/** Нові — першими; дописи без дати — в кінці. */
const byDateDesc = (a: Post, b: Post) => (b.date || '0').localeCompare(a.date || '0')

let cache: Promise<Post[]> | null = null

/** Усі дописи: з файлу content/posts.json і (якщо налаштовано) з Google Таблиці. */
export function loadPosts(): Promise<Post[]> {
  cache ??= fetchSheet(postsConfig.googleSheetCsvUrl).then((sheet) =>
    [...staticPosts(), ...(sheet ? postsFromSheet(sheet) : [])].sort(byDateDesc),
  )
  return cache
}

export function usePosts() {
  const [posts, setPosts] = useState<Post[] | null>(null)
  useEffect(() => {
    let alive = true
    loadPosts().then((list) => alive && setPosts(list))
    return () => {
      alive = false
    }
  }, [])
  return { loading: posts === null, posts: posts ?? [] }
}

export const postKey = (p: Post) => `${p.date}|${p.title}`
