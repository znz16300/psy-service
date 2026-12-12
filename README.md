# Психологічна служба Куликівського ліцею

Статичний сайт на Vite + TypeScript + React. Публікація: <https://znz16300.github.io/psy-service/> (репозиторій <https://github.com/znz16300/psy-service>).

## Публікація (один раз)

1. Завантажте вміст цієї теки в репозиторій `psy-service` (гілка `main`).
2. На GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Після кожної зміни файлів вкладка **Actions** сама збирає й публікує сайт (1–2 хв).

## Де що лежить

| Що | Де |
|---|---|
| Тексти головної, психолог (фото, контакти), розділи й меню, гарячі лінії | `content/site.json` |
| Сторінки розділів (Markdown) | `content/pages/<id розділу>/<адреса>.md` |
| Дописи за темами: Google Форма, список тем, власні дописи | `content/posts.json` |
| Фотогалерея: Google Форма, альбоми, повідомлення про згоду | `content/gallery.json` + тека `content/gallery/` |
| Тести | `content/tests/*.json`, тексти сторінки `content/tests.json` |
| Фото психолога | `public/images/psychologist.jpg` |
| Малюнки розділів | `public/illustrations/*.svg` |

## Документація

- **[docs/ІНСТРУКЦІЯ.md](docs/ІНСТРУКЦІЯ.md)** — правила додавання сторінок, розділів, тем, тестів; контакти психолога.
- **[docs/forms.md](docs/forms.md)** — налаштування двох Google Форм (фото й дописи) і модерація.

## Для розробника

```bash
npm install
npm run dev     # локальний сервер
npm run build   # збірка в dist/
```

Код: `src/sheets.ts` (спільне для Google-таблиць), `src/posts.ts`, `src/gallery.ts`, `src/tests.ts`, `src/site.ts`, сторінки в `src/pages/`.
Кожен розділ у `site.json` має `type` (`pages`, `tests`, `posts`, `gallery`, `help`); тип вирішує, що показує його сторінка.
