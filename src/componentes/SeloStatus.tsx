import { STATUS, type Status } from '../dominio/tipos'

const CORES: Record<Status, string> = {
  concluido: 'bg-verde-claro text-verde',
  andamento: 'bg-ambar-claro text-ambar',
  cancelado: 'bg-vermelho-claro text-vermelho',
}

export function SeloStatus({ status }: { status: Status }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-apoio font-medium whitespace-nowrap ${CORES[status]}`}>
      <span aria-hidden className="size-1.5 rounded-full bg-current" />
      {STATUS[status]}
    </span>
  )
}
