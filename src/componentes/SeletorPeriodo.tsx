import { Calendar, ChevronDown } from 'lucide-react'
import { descreverPeriodo, type Periodo } from '../dominio/periodo'

const rotulo = (periodo: Periodo) => {
  const texto = descreverPeriodo(periodo)
  return texto[0].toUpperCase() + texto.slice(1)
}

interface Props {
  periodo: Periodo
  opcoes: Periodo[]
  aoMudar: (periodo: Periodo) => void
}

export function SeletorPeriodo({ periodo, opcoes, aoMudar }: Props) {
  return (
    <div className="relative">
      <Calendar
        size={16}
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-secundario"
      />
      <select
        aria-label="Período"
        value={periodo}
        onChange={(e) => aoMudar(e.target.value)}
        className="h-11 w-full cursor-pointer appearance-none rounded-controle border border-borda bg-white pr-10 pl-10 text-base font-semibold sm:text-corpo">
        {opcoes.map((opcao) => (
          <option key={opcao} value={opcao}>
            {rotulo(opcao)}
          </option>
        ))}
      </select>
      <ChevronDown
        size={16}
        aria-hidden
        className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-secundario"
      />
    </div>
  )
}
