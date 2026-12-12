import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import type { MediaItem } from '../sheets'

interface Props {
  items: MediaItem[]
  /** З якого фото відкрити слайдер */
  start: number
  title: string
  onClose: () => void
}

/**
 * Слайдер на весь екран: фото й відео стоять у ряд і плавно їдуть
 * вліво/вправо від кнопок ‹ ›, клавіш ← → або свайпу (стрічка йде за пальцем).
 *
 * Гортання нескінченне: по краях стрічки стоять копії останнього й першого
 * слайда. Доїхавши до копії, стрічка непомітно перестрибує на справжній слайд,
 * тож з останнього фото на перше слайдер їде на один крок, а не через усі.
 */
export default function Lightbox({ items, start, title, onClose }: Props) {
  const count = items.length
  const loop = count > 1
  // Слайди зі «склейками» по краях: [останній, ...усі, перший]
  const slides = loop ? [items[count - 1], ...items, items[0]] : items
  const [pos, setPos] = useState(loop ? start + 1 : start)
  const [animate, setAnimate] = useState(true)
  const index = loop ? (pos - 1 + count) % count : pos

  const closeBtn = useRef<HTMLButtonElement>(null)
  const viewport = useRef<HTMLDivElement>(null)
  const drag = useRef<{ x: number; id: number; t: number } | null>(null)
  const [dx, setDx] = useState(0)

  const go = (step: number) => {
    if (!loop) return
    setAnimate(true)
    // Не даємо виїхати за «склейку», поки стрічка ще не перестрибнула.
    setPos((p) => Math.min(count + 1, Math.max(0, p + step)))
  }
  const goTo = (i: number) => {
    setAnimate(true)
    setPos(loop ? i + 1 : i)
  }

  // Після приїзду на копію — миттєво (без анімації) переносимо на справжній слайд.
  const onTransitionEnd = (e: React.TransitionEvent) => {
    if (e.target !== e.currentTarget || !loop) return
    if (pos === 0 || pos === count + 1) {
      setAnimate(false)
      setPos(pos === 0 ? count : 1)
    }
  }
  // Повертаємо анімацію на наступному кадрі після непомітного стрибка.
  useEffect(() => {
    if (animate) return
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setAnimate(true)))
    return () => cancelAnimationFrame(id)
  }, [animate])

  // Свайп двома пальцями на тачпаді (Mac) приходить як прокрутка вбік.
  // Стрічка йде за пальцями, а коли рух стихає — догортає або повертається.
  const wheel = useRef({ dx: 0, timer: 0, lockUntil: 0 })
  const goRef = useRef(go)
  goRef.current = go
  useEffect(() => {
    const el = viewport.current
    if (!el || !loop) return
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return
      e.preventDefault() // не даємо Chrome сприйняти жест як «Назад»
      const w = wheel.current
      if (performance.now() < w.lockUntil) return // догасає інерція попереднього змаху
      const width = el.clientWidth
      w.dx = Math.max(-width, Math.min(width, w.dx - e.deltaX))
      setDx(w.dx)
      window.clearTimeout(w.timer)
      const finish = (turn: boolean) => {
        const moved = w.dx
        w.dx = 0
        setAnimate(true)
        setDx(0)
        if (turn) {
          w.lockUntil = performance.now() + 450
          goRef.current(moved < 0 ? 1 : -1)
        }
      }
      if (Math.abs(w.dx) > width * 0.25) finish(true)
      else w.timer = window.setTimeout(() => finish(Math.abs(w.dx) > width * 0.08), 140)
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [loop])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') go(1)
      if (e.key === 'ArrowLeft') go(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeBtn.current?.focus()
    return () => {
      document.body.style.overflow = prev
    }
  }, [])

  const onPointerDown = (e: React.PointerEvent) => {
    if (!loop || (e.pointerType === 'mouse' && e.button !== 0)) return
    drag.current = { x: e.clientX, id: e.pointerId, t: performance.now() }
  }
  const onPointerMove = (e: React.PointerEvent) => {
    if (!drag.current || drag.current.id !== e.pointerId) return
    const moved = e.clientX - drag.current.x
    if (Math.abs(moved) > 5) (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
    setDx(moved)
  }
  const endDrag = (e: React.PointerEvent) => {
    if (!drag.current || drag.current.id !== e.pointerId) return
    const width = viewport.current?.clientWidth ?? window.innerWidth
    const moved = e.clientX - drag.current.x
    const speed = Math.abs(moved) / Math.max(1, performance.now() - drag.current.t) // пікселів за мс
    drag.current = null
    setAnimate(true)
    setDx(0)
    // Гортаємо, якщо потягнули далеко або швидко «змахнули».
    if (Math.abs(moved) > width * 0.2 || (Math.abs(moved) > 30 && speed > 0.4)) go(moved < 0 ? 1 : -1)
  }

  const dragging = dx !== 0
  const item = items[index]
  return createPortal(
    <div className="lightbox" role="dialog" aria-modal="true" aria-label={title}>
      <button ref={closeBtn} className="lightbox__close" onClick={onClose} aria-label="Закрити">
        ✕
      </button>
      <div
        ref={viewport}
        className="lightbox__viewport"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        <div
          className={`lightbox__track ${dragging || !animate ? 'lightbox__track--still' : ''}`}
          style={{ transform: `translate3d(calc(${-pos * 100}% + ${dx}px), 0, 0)` }}
          onTransitionEnd={onTransitionEnd}
        >
          {slides.map((m, i) => {
            const current = i === pos
            return (
              <div
                key={i}
                className="lightbox__slide"
                aria-hidden={!current}
                onClick={(e) => !dragging && e.target === e.currentTarget && onClose()}
              >
                {m.kind === 'photo' ? (
                  <img className="lightbox__img" src={m.src} alt="" draggable={false} decoding="async" referrerPolicy="no-referrer" />
                ) : current && m.src ? (
                  // Відео вбудовуємо лише на поточному слайді: при гортанні воно зупиняється.
                  <div className="lightbox__video">
                    <iframe src={m.src} title={title} allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowFullScreen />
                  </div>
                ) : m.src ? (
                  m.thumb && <img className="lightbox__img" src={m.thumb} alt="" draggable={false} referrerPolicy="no-referrer" />
                ) : (
                  <a className="btn btn--primary" href={m.url} target="_blank" rel="noreferrer">
                    Відкрити відео →
                  </a>
                )}
              </div>
            )
          })}
        </div>
      </div>
      {loop && (
        <>
          <button className="lightbox__nav lightbox__nav--prev" onClick={() => go(-1)} aria-label="Попереднє">
            ‹
          </button>
          <button className="lightbox__nav lightbox__nav--next" onClick={() => go(1)} aria-label="Наступне">
            ›
          </button>
          <div className="lightbox__dots" aria-hidden>
            {items.map((m, i) => (
              <button key={`${m.url}-${i}`} className={`lightbox__dot ${i === index ? 'lightbox__dot--on' : ''}`} onClick={() => goTo(i)} tabIndex={-1} />
            ))}
          </div>
        </>
      )}
      <p className="lightbox__caption">
        {item.caption || title} · {index + 1} / {count}
        {' · '}
        <a href={item.url} target="_blank" rel="noreferrer">
          оригінал
        </a>
      </p>
    </div>,
    document.body,
  )
}
