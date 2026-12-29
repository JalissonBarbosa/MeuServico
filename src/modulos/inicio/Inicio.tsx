import {
  ArrowRight,
  BriefcaseBusiness,
  ChartColumn,
  ChevronRight,
  CircleCheck,
  Plus,
  ReceiptText,
  TrendingUp,
  Wallet,
  type LucideIcon,
} from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { AvisoDados } from '../../componentes/AvisoDados'
import { Botao } from '../../componentes/Botao'
import { Cabecalho } from '../../componentes/Cabecalho'
import { Cartao } from '../../componentes/Cartao'
import { SeletorPeriodo } from '../../componentes/SeletorPeriodo'
import { TabelaServicos } from '../../componentes/TabelaServicos'
import { armazenamento } from '../../dados/armazenamento'
import { mensagemDe } from '../../dados/erros'
import { useDados } from '../../dados/useDados'
import { formatarMargem, formatarReais } from '../../dominio/financeiro'
import { anoMes, mesesDisponiveis, mesInicial, nomeMes, resumirMes, ultimoDia } from '../../dominio/periodo'
import { useFormularios } from '../../layout/formularios'
import { GraficoSemanas } from './GraficoSemanas'

function Indicador(props: {
  nome: string
  valor: string
  apoio: string
  Icone: LucideIcon
  corIcone: string
  corValor?: string
}) {
  const { nome, valor, apoio, Icone, corIcone, corValor = '' } = props
  return (
    <Cartao className="p-4 max-sm:p-3.5">
      <div className="flex items-start justify-between gap-2">
        <h2 className="pt-1 font-medium text-secundario">{nome}</h2>
        <span className={`grid size-7.5 shrink-0 max-[359px]:hidden place-items-center rounded-lg ${corIcone}`}>
          <Icone size={16} aria-hidden />
        </span>
      </div>
      <p
        className={`mt-1 text-[22px] leading-8 font-bold tracking-tight whitespace-nowrap sm:text-valor lg:text-[26px] xl:text-valor ${corValor}`}>
        {valor}
      </p>
      <p className="mt-1 text-apoio text-secundario">{apoio}</p>
    </Cartao>
  )
}

function Atalho({ nome, Icone, aoAbrir }: { nome: string; Icone: LucideIcon; aoAbrir: () => void }) {
  return (
    <button
      type="button"
      onClick={aoAbrir}
      className="flex min-h-11 w-full items-center gap-3 rounded-controle text-left font-semibold hover:bg-fundo">
      <span className="grid size-8 place-items-center rounded-lg bg-cinza-claro">
        <Icone size={16} aria-hidden />
      </span>
      {nome}
      <ChevronRight size={16} aria-hidden className="mr-1 ml-auto text-secundario" />
    </button>
  )
}

function PrimeiroUso({ aoCadastrar }: { aoCadastrar: () => void }) {
  const [erro, setErro] = useState('')
  return (
    <Cartao className="flex flex-wrap items-center justify-between gap-4 p-5">
      <div>
        <h2 className="text-secao font-semibold">Cadastre seu primeiro serviço</h2>
        <p className="text-secundario">
          Informe quanto cobrou e registre as despesas. O lucro aparece aqui sozinho.
        </p>
        {erro && <p role="alert" className="text-vermelho">{erro}</p>}
      </div>
      <div className="flex flex-wrap gap-3">
        <Botao
          variante="secundario"
          onClick={() => {
            try {
              armazenamento.carregarExemplo()
            } catch (e) {
              setErro(mensagemDe(e))
            }
          }}>
          Ver com dados de exemplo
        </Botao>
        <Botao onClick={aoCadastrar}>Cadastrar serviço</Botao>
      </div>
    </Cartao>
  )
}

export function Inicio() {
  const { servicos, despesas, exemplo } = useDados()
  const { abrirServico, abrirDespesa } = useFormularios()
  const navegar = useNavigate()
  const [busca, setBusca] = useSearchParams()

  const meses = mesesDisponiveis(servicos)
  const pedido = busca.get('mes')
  const mes = pedido && meses.includes(pedido) ? pedido : mesInicial(servicos)
  const resumo = resumirMes(servicos, despesas, mes)
  const prejuizo = resumo.lucroEstimado < 0

  return (
    <>
      <Cabecalho
        rotulo={`Visão geral / ${nomeMes(mes)} ${anoMes(mes)}`}
        titulo="Olá!"
        descricao="Veja quanto seus serviços renderam neste período."
        acoes={
          <>
            <SeletorPeriodo
              periodo={mes}
              opcoes={meses}
              aoMudar={(novo) => setBusca({ mes: novo }, { replace: true })}
            />
            <Botao onClick={() => abrirServico()}>
              <Plus size={16} aria-hidden /> Novo serviço
            </Botao>
          </>
        }
      />

      {servicos.length === 0 && <PrimeiroUso aoCadastrar={() => abrirServico()} />}

      <AvisoDados />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        <Indicador
          nome="Faturamento"
          valor={formatarReais(resumo.faturamento)}
          apoio="Valor dos serviços concluídos"
          Icone={Wallet}
          corIcone="bg-azul-claro text-grafico-faturamento"
        />
        <Indicador
          nome="Despesas"
          valor={formatarReais(resumo.despesas)}
          apoio="Custos dos serviços concluídos"
          Icone={ReceiptText}
          corIcone="bg-ambar-claro text-ambar"
        />
        <Indicador
          nome="Lucro estimado"
          valor={formatarReais(resumo.lucroEstimado)}
          apoio="Faturamento menos despesas"
          Icone={TrendingUp}
          corIcone="bg-verde-claro text-verde"
          corValor={prejuizo ? 'text-vermelho' : 'text-verde'}
        />
        <Indicador
          nome="Serviços concluídos"
          valor={String(resumo.concluidos)}
          apoio="Serviços neste período"
          Icone={CircleCheck}
          corIcone="bg-azul-claro text-grafico-faturamento"
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
        <Cartao className="p-4 sm:p-5">
          <div className="mb-3 flex items-start justify-between gap-3">
            <div>
              <h2 className="text-secao font-semibold">Evolução financeira</h2>
              <p className="text-secundario">Resultados dos serviços concluídos, em reais (R$).</p>
            </div>
            <span className="rotulo mt-2 rounded-md bg-cinza-claro px-2 py-1 whitespace-nowrap text-secundario">
              Por semana
            </span>
          </div>
          <GraficoSemanas semanas={resumo.semanas} />
        </Cartao>

        <div className="grid content-stretch gap-4 sm:max-lg:grid-cols-2 lg:grid-rows-[1fr_auto]">
          <Cartao className="p-4">
            <h2 className="mb-2 text-secao font-semibold">Acesso rápido</h2>
            <Atalho nome="Registrar despesa" Icone={ReceiptText} aoAbrir={() => abrirDespesa()} />
            <Atalho nome="Ver serviços" Icone={BriefcaseBusiness} aoAbrir={() => navegar('/servicos')} />
            <Atalho nome="Abrir relatórios" Icone={ChartColumn} aoAbrir={() => navegar('/relatorios')} />
          </Cartao>
          <section className="rounded-superficie bg-marinho p-4 text-white">
            <div className="flex items-center justify-between">
              <h2 className="rotulo text-[#d3dbe6]">Margem do período</h2>
              <TrendingUp size={16} aria-hidden className="text-ouro" />
            </div>
            <p className="mt-1.5 text-valor font-bold tracking-tight">
              {formatarMargem(resumo.margemEstimada)}
            </p>
            <p className="mt-1.5 text-apoio text-[#d3dbe6]">Lucro estimado ÷ faturamento</p>
          </section>
        </div>
      </div>

      <Cartao className="p-4 sm:p-5">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
          <div>
            <h2 className="text-secao font-semibold">Serviços recentes</h2>
            <p className="text-secundario">Últimos registros no período selecionado.</p>
          </div>
          <Link
            to="/servicos"
            className="inline-flex min-h-11 items-center gap-2 font-semibold text-grafico-faturamento hover:underline">
            Ver todos os serviços <ArrowRight size={16} aria-hidden />
          </Link>
        </div>
        {resumo.servicos.length > 0 ? (
          <TabelaServicos servicos={resumo.servicos.slice(0, 4)} despesas={despesas} />
        ) : (
          <p className="py-6 text-center text-secundario">Nenhum serviço neste período.</p>
        )}
        <p className="mt-2 text-apoio text-secundario">
          Valores de serviços em andamento não entram nos indicadores.
        </p>
      </Cartao>

      <footer className="flex flex-wrap justify-between gap-2 text-apoio text-secundario">
        <p>
          Período de referência: 1 a {ultimoDia(mes)} de {nomeMes(mes)} de {anoMes(mes)}
        </p>
        {exemplo && (
          <Link to="/configuracoes" className="underline">
            Inclui dados ilustrativos: remover
          </Link>
        )}
      </footer>
    </>
  )
}
