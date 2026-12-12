// Спільні інструменти для даних із Google Форм (через опубліковану Google Таблицю):
// розбір CSV, дати, фото й відео з Google Диска та YouTube.
// Із цього файлу користуються і дописи (posts.ts), і фотогалерея (gallery.ts):
// щоб підключити ще одну форму, достатньо написати невеликий файл за їхнім зразком.

const pad = (n: number) => String(n).padStart(2, '0')

/** Сьогоднішня дата у форматі РРРР-ММ-ДД (за місцевим часом). */
export function todayIso(): string {
  const d = new Date()
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/**
 * Перетворює дату з таблиці у формат РРРР-ММ-ДД.
 * Розуміє «2027-01-20», «20.01.2027» (українська локаль таблиці)
 * і «1/20/2027» (американська локаль, яку Google ставить за замовчуванням).
 * Час після дати (як у «Позначці часу» форми) ігнорується.
 */
export function normalizeDate(raw: string): string | null {
  const s = raw.trim()
  let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/)
  if (m) return `${m[1]}-${pad(+m[2])}-${pad(+m[3])}`
  m = s.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})/)
  if (m) return `${m[3]}-${pad(+m[2])}-${pad(+m[1])}`
  m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/)
  if (m) return `${m[3]}-${pad(+m[1])}-${pad(+m[2])}`
  return null
}

const MONTHS = ['січня', 'лютого', 'березня', 'квітня', 'травня', 'червня', 'липня', 'серпня', 'вересня', 'жовтня', 'листопада', 'грудня']

/** «20 січня 2027» */
export function formatDate(iso: string): string {
  if (!iso) return ''
  const [y, m, d] = iso.split('-').map(Number)
  return `${d} ${MONTHS[m - 1]} ${y}`
}

/** Простий розбір CSV (з лапками, комами й переносами рядків усередині значень). */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = []
  let row: string[] = []
  let cell = ''
  let quoted = false
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    if (quoted) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          cell += '"'
          i++
        } else quoted = false
      } else cell += ch
    } else if (ch === '"') quoted = true
    else if (ch === ',') {
      row.push(cell)
      cell = ''
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++
      row.push(cell)
      rows.push(row)
      row = []
      cell = ''
    } else cell += ch
  }
  if (cell !== '' || row.length) {
    row.push(cell)
    rows.push(row)
  }
  return rows
}

/**
 * Приймає як посилання «Опублікувати в Інтернеті → CSV», так і звичайне
 * посилання на таблицю з адресного рядка (…/edit#gid=…). Друге перетворюємо
 * на CSV-вивантаження; для нього таблиця має бути відкрита
 * «Усім, хто має посилання → Читач».
 */
export function csvUrl(raw: string): string {
  const url = raw.trim()
  const m = url.match(/docs\.google\.com\/spreadsheets\/d\/([\w-]{20,})/)
  if (!m || /output=csv|tqx=out:csv|format=csv/.test(url)) return url
  const gid = url.match(/[#?&]gid=(\d+)/)?.[1]
  return `https://docs.google.com/spreadsheets/d/${m[1]}/gviz/tq?tqx=out:csv${gid ? `&gid=${gid}` : ''}`
}

/**
 * Таблиця відповідей: звертатися до стовпців можна за початком назви
 * (без урахування регістру), тож «Тема», «Тема допису» і «тема» — той самий стовпець.
 */
export class Sheet {
  private names: string[]
  private rows: string[][]

  constructor(csv: string) {
    const [header = [], ...rows] = parseCsv(csv)
    this.names = header.map((h) => h.trim().toLowerCase())
    this.rows = rows.filter((r) => r.some((c) => c.trim()))
  }

  get size() {
    return this.rows.length
  }

  /** Номери стовпців, назва яких починається з одного з prefixes (але не містить жодного з except). */
  columns(prefixes: string[], except: string[] = []): number[] {
    return this.names.flatMap((n, i) =>
      prefixes.some((p) => n.startsWith(p)) && !except.some((e) => n.includes(e)) ? [i] : [],
    )
  }

  /** Номери стовпців, у назві яких є одне зі слів (для «фото» й «відео»: «Додайте фото», «Фото з заходу»). */
  columnsWith(words: string[]): number[] {
    return this.names.flatMap((n, i) => (words.some((w) => n.includes(w)) ? [i] : []))
  }

  /** Рядки таблиці як функції читання: row.get(стовпці) повертає перше непорожнє значення. */
  *records(): Generator<Row> {
    for (const r of this.rows) yield new Row(r)
  }
}

export class Row {
  constructor(private cells: string[]) {}

  /** Перше непорожнє значення зі стовпців (порожній рядок, якщо всі порожні). */
  get(cols: number[]): string {
    for (const i of cols) {
      const v = (this.cells[i] ?? '').trim()
      if (v) return v
    }
    return ''
  }

  /** Усі посилання з кількох стовпців (у стовпці їх може бути кілька через кому, пробіл чи «;»). */
  urls(cols: number[]): string[] {
    return cols.flatMap((i) => splitUrls(this.cells[i] ?? ''))
  }
}

const YES = ['так', '+', 'yes', 'true', 'показати', 'опублікувати', '✓', '✔']

/** Чи поставив модератор «так» у стовпці «Показати». */
export const isApproved = (value: string) => YES.includes(value.trim().toLowerCase())

export const splitUrls = (v: string) => v.split(/[\s,;]+/).filter((u) => /^https?:\/\//.test(u))

/** Завантажує CSV за посиланням; помилка мережі не ламає сайт, а лише дає порожній результат. */
export async function fetchSheet(rawUrl: string | undefined): Promise<Sheet | null> {
  const url = rawUrl?.trim() && csvUrl(rawUrl)
  if (!url) return null
  try {
    const r = await fetch(url)
    if (!r.ok) throw new Error(String(r.status))
    return new Sheet(await r.text())
  } catch (err) {
    console.warn('Не вдалося завантажити дані з Google Таблиці:', err)
    return null
  }
}

/** Посилання на форму, у якій поле «Тема» (чи інше) заповнене заздалегідь. */
export function prefilledFormUrl(formUrl: string, entryId: string | undefined, value: string | undefined): string {
  if (!entryId || !value) return formUrl
  const entry = entryId.startsWith('entry.') ? entryId : `entry.${entryId}`
  const sep = formUrl.includes('?') ? '&' : '?'
  return `${formUrl}${sep}usp=pp_url&${entry}=${encodeURIComponent(value)}`
}

// ───────── Фото й відео ─────────

/** Ідентифікатор файлу Google Диска з посилання виду …open?id=… або …/file/d/…/ */
export function driveId(url: string): string | null {
  return (
    url.match(/drive\.google\.com\/.*[?&]id=([\w-]+)/)?.[1] ??
    url.match(/drive\.google\.com\/file\/d\/([\w-]+)/)?.[1] ??
    null
  )
}

/** Адреса картинки для показу на сайті (для фото з Google Диска — мініатюра). */
export function photoSrc(url: string, width = 800): string {
  const id = driveId(url)
  return id ? `https://drive.google.com/thumbnail?id=${id}&sz=w${width}` : url
}

const youtubeId = (url: string) =>
  url.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([\w-]{11})/)?.[1]

/** Адреса для вбудовування відео (YouTube або Google Диск); null, якщо вбудувати не можна. */
export function videoEmbed(url: string): string | null {
  const yt = youtubeId(url)
  if (yt) return `https://www.youtube-nocookie.com/embed/${yt}`
  const id = driveId(url)
  if (id) return `https://drive.google.com/file/d/${id}/preview`
  return null
}

/** Один елемент слайдера: фото або відео. */
export interface MediaItem {
  kind: 'photo' | 'video'
  /** Оригінальне посилання */
  url: string
  /** Маленька картинка для стрічки (для відео може бути порожньою) */
  thumb?: string
  /** Велике фото або адреса для вбудовування відео (порожня, якщо відео не вбудовується) */
  src: string
  /** Підпис під фото (якщо немає, у слайдері показується назва допису) */
  caption?: string
}

export function photoItem(url: string, caption?: string): MediaItem {
  return { kind: 'photo', url, thumb: photoSrc(url, 400), src: photoSrc(url, 1280), caption }
}

export function videoItem(url: string): MediaItem {
  const yt = youtubeId(url)
  const id = driveId(url)
  return {
    kind: 'video',
    url,
    thumb: yt ? `https://i.ytimg.com/vi/${yt}/hqdefault.jpg` : id ? photoSrc(url, 400) : undefined,
    src: videoEmbed(url) ?? '',
  }
}
