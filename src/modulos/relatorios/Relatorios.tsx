import { ChevronRight } from 'lucide-react'
import { Link, useSearchParams } from 'react-router'
import { Cabecalho } from '../../componentes/Cabecalho'
import { Cartao } from '../../componentes/Cartao'
import { SeletorPeriodo } from '../../componentes/SeletorPeriodo'
import { useDados } from '../../dados/useDados'
import { formatarMargem, formatarReais } from '../../dominio/financeiro'
import {
  anosDisponiveis,
  descreverPeriodo,
  formatarData,
  mesesDisponiveis,
  mesInicial,
  resumirPeriodo,
  resumirServicos,
} from '../../dominio/periodo'

const corResultado = (valor: number) => (valor < 0 ? 'text-vermelho' : 'text-verde')

export function Relatorios() {
  const { servicos, despesas } = useDados()
  const [busca, setBusca] = useSearchParams()

  const opcoes = ['', ...anosDisponiveis(servicos), ...mesesDisponiveis(servicos)]
  const pedido = busca.get('periodo')
  const periodo = pedido !== null && opcoes.includes(pedido) ? pedido : mesInicial(servicos)
  const resumo = resumirPeriodo(servicos, despesas, periodo)
  const fora = resumo.servicos.length - resumo.concluidos.length

  const totais = [
    ['Faturamento', formatarReais(resumo.faturamento), ''],
    ['Despesas', formatarReais(resumo.despesas), ''],
    ['Lucro estimado', formatarReais(resumo.lucroEstimado), corResultado(resumo.lucroEstimado)],
    ['Margem', formatarMargem(resumo.margemEstimada), ''],
    ['Serviços concluídos', String(resumo.concluidos.length), ''],
  ]

  return (
    <>
      <Cabecalho
        rotulo={`Relatórios / ${descreverPeriodo(periodo)}`}
        titulo="Relatórios"
        descricao="Resultado dos serviços concluídos no período escolhido."
        acoes={
          <SeletorPeriodo
            periodo={periodo}
            opcoes={opcoes}
            aoMudar={(novo) => setBusca({ periodo: novo }, { replace: true })}
          />
        }
      />

      <Cartao className="p-4 sm:p-5">
        <h2 className="mb-3 text-secao font-semibold">Resumo do período</h2>
        <dl className="grid grid-cols-2 gap-x-4 gap-y-5 md:grid-cols-3 xl:grid-cols-5">
          {totais.map(([nome, valor, cor]) => (
            <div key={nome}>
              <dt className="font-medium text-secundario">{nome}</dt>
              <dd className={`text-[22px] leading-8 font-bold tracking-tight whitespace-nowrap ${cor}`}>
                {valor}
              </dd>
            </div>
          ))}
        </dl>
      </Cartao>

      <Cartao className="p-4 sm:p-5">
        <h2 className="text-secao font-semibold">Resultado por serviço</h2>
        <p className="text-secundario">Quanto sobrou de cada trabalho.</p>
        {resumo.concluidos.length === 0 ? (
          <p className="py-6 text-center text-secundario">Nenhum serviço concluído neste período.</p>
        ) : (
          <ul className="mt-2">
            {resumo.concluidos.map((servico) => {
              const r = resumirServicos([servico], despesas)
              return (
                <li key={servico.id} className="border-b border-borda last:border-0">
                  <Link
                    to={`/servicos/${servico.id}`}
                    className="flex items-center gap-3 rounded-controle py-3 hover:bg-fundo">
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold break-words">{servico.nome}</span>
                      <span className="block text-apoio break-words text-secundario">
                        {servico.cliente && `${servico.cliente} · `}
                        {formatarData(servico.data)}
                      </span>
                      <span className="mt-1 block text-apoio text-secundario">
                        Cobrado {formatarReais(r.faturamento)} · Despesas {formatarReais(r.despesas)}
                      </span>
                    </span>
                    <span className="text-right whitespace-nowrap">
                      <b className={`block font-semibold ${corResultado(r.lucroEstimado)}`}>
                        {formatarReais(r.lucroEstimado)}
                      </b>
                      <span className="block text-apoio text-secundario">
                        Margem {formatarMargem(r.margemEstimada)}
                      </span>
                    </span>
                    <ChevronRight size={16} aria-hidden className="shrink-0 text-secundario" />
                  </Link>
                </li>
              )
            })}
          </ul>
        )}
        {fora > 0 && (
          <p className="mt-2 text-apoio text-secundario">
            Fora da conta, por estarem em andamento ou cancelados: {fora}.
          </p>
        )}
      </Cartao>

      <p className="text-apoio text-secundario">
        Lucro estimado é o valor cobrado menos as despesas registradas. Não inclui impostos nem outros
        custos que não foram lançados.
      </p>
    </>
  )
}
