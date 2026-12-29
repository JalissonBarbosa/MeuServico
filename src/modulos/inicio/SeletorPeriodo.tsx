import { Calendar, ChevronDown } from 'lucide-react'
import { anoMes, nomeMes, type Mes } from '../../dominio/periodo'

const rotulo = (mes: Mes) => {
  const nome = nomeMes(mes)
  return `${nome[0].toUpperCase()}${nome.slice(1)} de ${anoMes(mes)}`
}

interface Props {
  mes: Mes
  meses: Mes[]
  aoMudar: (mes: Mes) => void
}

export function SeletorPeriodo({ mes, meses, aoMudar }: Props) {
  return (
    <div className="relative">
      <Calendar
        size={16}
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-secundario"
      />
      <select
        aria-label="Período"
        value={mes}
        onChange={(e) => aoMudar(e.target.value)}
        className="h-11 w-full cursor-pointer appearance-none rounded-controle border border-borda bg-white pr-10 pl-10 text-base font-semibold sm:text-corpo">
        {meses.map((m) => (
          <option key={m} value={m}>
            {rotulo(m)}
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
