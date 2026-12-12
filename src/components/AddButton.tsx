/** Кнопка, що відкриває Google Форму в новій вкладці. */
export default function AddButton({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a className="btn btn--dark" href={href} target="_blank" rel="noreferrer">
      {children}
    </a>
  )
}
