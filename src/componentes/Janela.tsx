import { X } from 'lucide-react'
import { useEffect, useId, useRef, type ReactNode } from 'react'

/** Janela sobre a tela. Usa <dialog>, que já cuida do foco e da tecla Esc. */
export function Janela({
  titulo,
  aoFechar,
  children,
}: {
  titulo: string
  aoFechar: () => void
  children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const id = useId()

  useEffect(() => {
    const janela = ref.current!
    janela.showModal()
    return () => janela.close()
  }, [])

  return (
    <dialog
      ref={ref}
      aria-labelledby={id}
      onCancel={(e) => {
        e.preventDefault()
        aoFechar()
      }}
      className="m-auto max-h-[calc(100dvh-24px)] w-[calc(100%-24px)] max-w-lg overflow-y-auto rounded-superficie bg-white p-5 text-tinta shadow-xl sm:p-6">
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2 id={id} className="text-secao font-semibold">
          {titulo}
        </h2>
        <button
          type="button"
          aria-label="Fechar"
          onClick={aoFechar}
          className="-m-2 grid size-11 place-items-center rounded-controle text-secundario hover:bg-cinza-claro">
          <X size={18} />
        </button>
      </div>
      {children}
    </dialog>
  )
}
