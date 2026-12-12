// Фотогалерея.
// Джерела: (1) Google Форма «Додати фото» → Google Таблиця → CSV,
// (2) файли в теці content/gallery/ (підтека = альбом).
// Інструкція: docs/forms.md
import config from '../content/gallery.json'
import { useEffect, useState } from 'react'
import { fetchSheet, isApproved, normalizeDate, photoItem, type MediaItem, type Sheet } from './sheets'

export interface GalleryPhoto {
  media: MediaItem
  caption: string
  /** Назва альбому (порожньо — «Без альбому») */
  album: string
  date: string
}

interface GalleryConfig {
  intro?: string
  /** Повідомлення про згоду на публікацію, показується над галереєю */
  notice?: string
  googleFormUrl?: string
  googleSheetCsvUrl?: string
  /** Порядок альбомів у фільтрі (інші додаються після них) */
  albums?: string[]
}

export const galleryConfig = config as GalleryConfig

export const NO_ALBUM = 'Без альбому'

// ── Фото з теки content/gallery/ ──
const files = import.meta.glob<string>('../content/gallery/**/*.{png,jpg,jpeg,webp,gif,PNG,JPG,JPEG,WEBP,GIF}', {
  eager: true,
  query: '?url',
  import: 'default',
})

/** «2026-12-05 Тиждень психології_1.jpg» → дата 2026-12-05, підпис «Тиждень психології 1» */
function parseName(file: string) {
  const base = file.replace(/\.[^.]+$/, '')
  const m = base.match(/^(\d{4}-\d{2}-\d{2})[\s_-]*(.*)$/)
  const date = m ? m[1] : ''
  const caption = (m ? m[2] : base).replace(/[_]+/g, ' ').trim()
  return { date, caption }
}

function localPhotos(): GalleryPhoto[] {
  return Object.entries(files).map(([path, url]) => {
    const rel = path.replace(/^.*content\/gallery\//, '')
    const parts = rel.split('/')
    const file = parts.pop()!
    const { date, caption } = parseName(file)
    return {
      media: photoItem(url, caption || undefined),
      caption,
      album: parts[0]?.replace(/_/g, ' ') ?? '',
      date,
    }
  })
}

// ── Фото з Google Форми ──
function photosFromSheet(sheet: Sheet): GalleryPhoto[] {
  const col = {
    show: sheet.columns(['показ', 'опубл']),
    caption: sheet.columns(['підпис', 'назва', 'опис', 'заголовок'], ['фото']),
    album: sheet.columns(['альбом', 'тема', 'категорія']),
    date: [...sheet.columns(['дата']), ...sheet.columns(['позначка часу', 'timestamp'])],
    photos: sheet.columnsWith(['фото']),
  }
  if (!col.show.length) {
    console.warn('У таблиці фотографій немає стовпця «Показати», тож жодне фото з неї не публікується.')
    return []
  }
  const list: GalleryPhoto[] = []
  for (const r of sheet.records()) {
    if (!isApproved(r.get(col.show))) continue
    const caption = r.get(col.caption)
    const album = r.get(col.album)
    const date = normalizeDate(r.get(col.date)) ?? ''
    for (const url of r.urls(col.photos)) {
      list.push({ media: photoItem(url, caption || undefined), caption, album, date })
    }
  }
  return list
}

let cache: Promise<GalleryPhoto[]> | null = null

/** Нові фото — першими; без дати — в кінці. */
export function loadGallery(): Promise<GalleryPhoto[]> {
  cache ??= fetchSheet(galleryConfig.googleSheetCsvUrl).then((sheet) =>
    [...(sheet ? photosFromSheet(sheet) : []), ...localPhotos()].sort((a, b) =>
      (b.date || '0').localeCompare(a.date || '0'),
    ),
  )
  return cache
}

export function useGallery() {
  const [photos, setPhotos] = useState<GalleryPhoto[] | null>(null)
  useEffect(() => {
    let alive = true
    loadGallery().then((list) => alive && setPhotos(list))
    return () => {
      alive = false
    }
  }, [])
  return { loading: photos === null, photos: photos ?? [] }
}

/** Альбоми: спершу в порядку з gallery.json, потім решта за появою. */
export function albumsOf(photos: GalleryPhoto[]): string[] {
  const present = new Set(photos.map((p) => p.album || NO_ALBUM))
  const ordered = (galleryConfig.albums ?? []).filter((a) => present.has(a))
  for (const a of present) if (!ordered.includes(a)) ordered.push(a)
  return ordered
}
