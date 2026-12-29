import type { ButtonHTMLAttributes } from 'react'

const VARIANTES = {
  primario: 'bg-ouro text-tinta hover:bg-ouro-forte disabled:bg-[#e8edf3] disabled:text-secundario',
  secundario: 'border border-borda bg-white text-tinta hover:bg-cinza-claro',
  perigo: 'border border-borda bg-white text-vermelho hover:bg-vermelho-claro',
}

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variante?: keyof typeof VARIANTES
}

export function Botao({ variante = 'primario', className = '', type = 'button', ...resto }: Props) {
  return (
    <button
      type={type}
      className={`inline-flex min-h-11 items-center justify-center gap-2.5 rounded-controle px-4 text-corpo font-semibold whitespace-nowrap transition-colors ${VARIANTES[variante]} ${className}`}
      {...resto}
    />
  )
}
