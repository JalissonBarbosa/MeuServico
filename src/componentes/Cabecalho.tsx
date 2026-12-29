import type { ReactNode } from 'react'

interface Props {
  rotulo: string
  titulo: string
  descricao?: string
  acoes?: ReactNode
}

export function Cabecalho({ rotulo, titulo, descricao, acoes }: Props) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-4">
      <div className="min-w-0">
        <p className="rotulo text-secundario">{rotulo}</p>
        <h1 className="text-[30px] leading-[38px] font-bold tracking-tight break-words md:text-titulo">
          {titulo}
        </h1>
        {descricao && <p className="mt-1 text-secundario">{descricao}</p>}
      </div>
      {acoes && <div className="flex flex-wrap gap-3 max-sm:w-full max-sm:*:flex-auto">{acoes}</div>}
    </header>
  )
}
