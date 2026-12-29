import { ArrowLeft, Check, Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { Botao } from '../../componentes/Botao'
import { Cabecalho } from '../../componentes/Cabecalho'
import { Cartao } from '../../componentes/Cartao'
import { Confirmacao } from '../../componentes/Confirmacao'
import { SeloStatus } from '../../componentes/SeloStatus'
import { mensagemDe } from '../../dados/erros'
import { armazenamento } from '../../dados/armazenamento'
import { useDados } from '../../dados/useDados'
import { calcularResumo, formatarMargem, formatarReais } from '../../dominio/financeiro'
import { formatarData } from '../../dominio/periodo'
import { nomeCategoria, tituloDespesa, type Despesa } from '../../dominio/tipos'
import { useFormularios } from '../../layout/formularios'

export function DetalheServico() {
  const { id } = useParams()
  const dados = useDados()
  const navegar = useNavigate()
  const { abrirServico, abrirDespesa, avisar } = useFormularios()
  const [excluir, setExcluir] = useState<'servico' | Despesa | null>(null)

  const voltar = (
    <Link to="/servicos" className="inline-flex min-h-11 items-center gap-2 self-start font-semibold text-secundario hover:text-tinta">
      <ArrowLeft size={16} aria-hidden /> Serviços
    </Link>
  )

  const servico = dados.servicos.find((s) => s.id === id)
  if (!servico) {
    return (
      <>
        {voltar}
        <p className="text-secundario">Este serviço não existe mais neste navegador.</p>
      </>
    )
  }

  const despesas = dados.despesas
    .filter((d) => d.servicoId === servico.id)
    .sort((a, b) => b.data.localeCompare(a.data))
  const resumo = calcularResumo([servico.valor], despesas.map((d) => d.valor))
  const corLucro = resumo.lucroEstimado < 0 ? 'text-vermelho' : 'text-verde'

  const numeros = [
    ['Valor cobrado', formatarReais(resumo.faturamento), ''],
    ['Despesas', formatarReais(resumo.despesas), ''],
    ['Lucro estimado', formatarReais(resumo.lucroEstimado), corLucro],
    ['Margem estimada', formatarMargem(resumo.margemEstimada), corLucro],
  ]

  return (
    <>
      <div className="-mb-4 flex">{voltar}</div>
      <Cabecalho
        rotulo={formatarData(servico.data)}
        titulo={servico.nome}
        descricao={servico.cliente || 'Cliente não informado'}
        acoes={
          <>
            <Botao variante="secundario" onClick={() => abrirServico(servico)}>
              <Pencil size={16} aria-hidden /> Editar
            </Botao>
            <Botao onClick={() => abrirDespesa({ servicoId: servico.id })}>
              <Plus size={16} aria-hidden /> Despesa
            </Botao>
          </>
        }
      />
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <SeloStatus status={servico.status} />
        {servico.status === 'andamento' && (
          <>
            <Botao
              variante="secundario"
              onClick={() => {
                try {
                  armazenamento.salvarServico({ ...servico, status: 'concluido' })
                  avisar('Serviço concluído. Ele já entra nos resultados.')
                } catch (e) {
                  avisar(mensagemDe(e))
                }
              }}>
              <Check size={16} aria-hidden /> Marcar como concluído
            </Botao>
            <p className="text-apoio text-secundario">Entra nos resultados depois de concluído.</p>
          </>
        )}
      </div>

      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        {numeros.map(([nome, valor, cor]) => (
          <div key={nome} className="rounded-superficie border border-borda bg-white p-4 shadow-cartao">
            <dt className="font-medium text-secundario">{nome}</dt>
            <dd className={`mt-1 text-[22px] leading-8 font-bold tracking-tight whitespace-nowrap ${cor}`}>
              {valor}
            </dd>
          </div>
        ))}
      </dl>

      <Cartao className="p-4 sm:p-5">
        <h2 className="mb-2 text-secao font-semibold">Despesas do serviço</h2>
        {despesas.length === 0 ? (
          <p className="py-6 text-center text-secundario">Nenhuma despesa registrada.</p>
        ) : (
          <ul>
            {despesas.map((d) => (
              <li key={d.id} className="flex items-center gap-1 border-b border-borda py-2 last:border-0">
                <div className="min-w-0 flex-1">
                  <p className="font-semibold break-words">{tituloDespesa(d)}</p>
                  <p className="text-apoio text-secundario">
                    {formatarData(d.data)} · {nomeCategoria(d.categoria)}
                  </p>
                </div>
                <p className="px-2 font-semibold whitespace-nowrap">{formatarReais(d.valor)}</p>
                <button
                  type="button"
                  aria-label={`Editar: ${tituloDespesa(d)}, ${nomeCategoria(d.categoria)}`}
                  onClick={() => abrirDespesa(d)}
                  className="grid size-11 place-items-center rounded-controle text-secundario hover:bg-cinza-claro">
                  <Pencil size={16} />
                </button>
                <button
                  type="button"
                  aria-label={`Excluir: ${tituloDespesa(d)}, ${nomeCategoria(d.categoria)}`}
                  onClick={() => setExcluir(d)}
                  className="grid size-11 place-items-center rounded-controle text-vermelho hover:bg-vermelho-claro">
                  <Trash2 size={16} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </Cartao>

      <Botao variante="perigo" className="self-start" onClick={() => setExcluir('servico')}>
        <Trash2 size={16} aria-hidden /> Excluir serviço
      </Botao>

      {excluir === 'servico' && (
        <Confirmacao
          titulo="Excluir serviço?"
          texto={`"${servico.nome}" e as despesas dele serão apagados. Não dá para desfazer.`}
          acao="Excluir serviço"
          aoFechar={() => setExcluir(null)}
          aoConfirmar={() => {
            armazenamento.excluirServico(servico.id)
            navegar('/servicos', { replace: true })
          }}
        />
      )}
      {excluir && excluir !== 'servico' && (
        <Confirmacao
          titulo="Excluir despesa?"
          texto={`${tituloDespesa(excluir)} (${nomeCategoria(excluir.categoria)}), ${formatarReais(excluir.valor)}. Não dá para desfazer.`}
          acao="Excluir despesa"
          aoFechar={() => setExcluir(null)}
          aoConfirmar={() => armazenamento.excluirDespesa(excluir.id)}
        />
      )}
    </>
  )
}
