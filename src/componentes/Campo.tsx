import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes } from 'react'

// 16px no celular: abaixo disso o Safari do iPhone amplia a tela ao tocar no campo.
const controle = (erro?: string) =>
  `h-11 w-full min-w-0 rounded-controle border bg-white px-3 text-base text-tinta placeholder:text-secundario focus:outline-2 focus:-outline-offset-1 focus:outline-azul sm:text-corpo ${
    erro ? 'border-vermelho' : 'border-borda'
  }`

interface Base {
  rotulo: string
  ajuda?: string
  erro?: string
}

function Moldura({ id, rotulo, ajuda, erro, children }: Base & { id: string; children: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={id} className="font-semibold">
        {rotulo}
      </label>
      {children}
      {(erro || ajuda) && (
        <p id={`${id}-ajuda`} className={`text-apoio ${erro ? 'text-vermelho' : 'text-secundario'}`}>
          {erro ?? ajuda}
        </p>
      )}
    </div>
  )
}

export function Campo({ rotulo, ajuda, erro, ...resto }: Base & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId()
  return (
    <Moldura {...{ id, rotulo, ajuda, erro }}>
      <input
        id={id}
        aria-invalid={erro ? true : undefined}
        aria-describedby={erro || ajuda ? `${id}-ajuda` : undefined}
        className={controle(erro)}
        {...resto}
      />
    </Moldura>
  )
}

export function Selecao({ rotulo, ajuda, erro, ...resto }: Base & SelectHTMLAttributes<HTMLSelectElement>) {
  const id = useId()
  return (
    <Moldura {...{ id, rotulo, ajuda, erro }}>
      <select
        id={id}
        aria-invalid={erro ? true : undefined}
        aria-describedby={erro || ajuda ? `${id}-ajuda` : undefined}
        className={controle(erro)}
        {...resto}
      />
    </Moldura>
  )
}
