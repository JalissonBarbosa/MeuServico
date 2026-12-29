import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router'
import { calcularResumo, formatarReais } from '../dominio/financeiro'
import { formatarData } from '../dominio/periodo'
import type { Despesa, Servico } from '../dominio/tipos'
import { SeloStatus } from './SeloStatus'

const corLucro = (lucro: number) => (lucro < 0 ? 'text-vermelho' : 'text-verde')

/** Tabela no computador; lista de blocos em telas menores, onde sete colunas não cabem. */
export function TabelaServicos({ servicos, despesas }: { servicos: Servico[]; despesas: Despesa[] }) {
  const linhas = servicos.map((servico) => {
    const doServico = despesas.filter((d) => d.servicoId === servico.id).map((d) => d.valor)
    const resumo = calcularResumo([servico.valor], doServico)
    return {
      servico,
      despesas: doServico.length > 0 ? formatarReais(resumo.despesas) : '—',
      // Antes da conclusão o lucro ainda pode mudar, por isso não é exibido.
      lucro: servico.status === 'concluido' ? resumo.lucroEstimado : null,
    }
  })

  return (
    <>
      <table className="hidden w-full border-collapse text-left xl:table">
        <thead className="text-apoio text-secundario *:*:bg-[#f0f3f7] *:*:px-2 *:*:py-2 *:*:font-medium">
          <tr>
            <th className="rounded-l-lg">Serviço</th>
            <th>Cliente</th>
            <th>Data</th>
            <th className="text-right">Valor</th>
            <th className="text-right">Despesas</th>
            <th className="text-right">Lucro</th>
            <th className="pl-5!">Status</th>
            <th className="rounded-r-lg">
              <span className="sr-only">Abrir</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {linhas.map(({ servico, despesas, lucro }) => (
            <tr
              key={servico.id}
              className="relative border-b border-borda last:border-0 hover:bg-fundo *:px-2 *:py-3">
              <td className="max-w-64 truncate font-semibold">
                <Link to={`/servicos/${servico.id}`} className="after:absolute after:inset-0">
                  {servico.nome}
                </Link>
              </td>
              <td className="max-w-48 truncate text-secundario">{servico.cliente || '—'}</td>
              <td className="whitespace-nowrap text-secundario">{formatarData(servico.data)}</td>
              <td className="text-right font-semibold whitespace-nowrap">{formatarReais(servico.valor)}</td>
              <td className="text-right whitespace-nowrap text-secundario">{despesas}</td>
              <td
                className={`text-right whitespace-nowrap ${lucro === null ? 'text-secundario' : `font-semibold ${corLucro(lucro)}`}`}>
                {lucro === null ? '—' : formatarReais(lucro)}
              </td>
              <td className="pl-5!">
                <SeloStatus status={servico.status} />
              </td>
              <td className="w-8 text-secundario">
                <ChevronRight size={16} aria-hidden />
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <ul className="xl:hidden">
        {linhas.map(({ servico, despesas, lucro }) => (
          <li key={servico.id} className="border-b border-borda last:border-0">
            <Link to={`/servicos/${servico.id}`} className="block py-3.5">
              <span className="flex items-start justify-between gap-3">
                <span className="min-w-0">
                  <span className="block font-semibold break-words">{servico.nome}</span>
                  <span className="block text-apoio break-words text-secundario">
                    {servico.cliente && `${servico.cliente} · `}
                    {formatarData(servico.data)}
                  </span>
                </span>
                <SeloStatus status={servico.status} />
              </span>
              <span className="mt-2.5 grid grid-cols-3 gap-2 text-apoio text-secundario">
                <span>
                  Valor
                  <b className="block text-corpo font-semibold text-tinta">{formatarReais(servico.valor)}</b>
                </span>
                <span>
                  Despesas
                  <span className="block text-corpo">{despesas}</span>
                </span>
                <span>
                  Lucro
                  <b
                    className={`block text-corpo font-semibold ${lucro === null ? '' : corLucro(lucro)}`}>
                    {lucro === null ? '—' : formatarReais(lucro)}
                  </b>
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  )
}
