import { calcularResumo, type ResumoFinanceiro } from './financeiro'
import type { Despesa, Servico } from './tipos'

/** Mês no formato AAAA-MM. */
export type Mes = string

const doisDigitos = (n: number) => String(n).padStart(2, '0')

export function hoje(agora = new Date()): string {
  return `${agora.getFullYear()}-${doisDigitos(agora.getMonth() + 1)}-${doisDigitos(agora.getDate())}`
}

export const DATA_MINIMA = '2000-01-01'
export const DATA_MAXIMA = '2099-12-31'

/** Data real entre 2000 e 2099. O campo de data do navegador aceita anos como 20260. */
export function dataValida(data: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data) || data < DATA_MINIMA || data > DATA_MAXIMA) return false
  const lida = new Date(`${data}T00:00:00Z`)
  return !Number.isNaN(lida.getTime()) && lida.toISOString().startsWith(data)
}

const partes = (mes: Mes) => mes.split('-').map(Number) as [number, number]

export const ultimoDia = (mes: Mes) => {
  const [ano, numero] = partes(mes)
  return new Date(ano, numero, 0).getDate()
}

const MESES = [
  'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
  'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro',
]

export const nomeMes = (mes: Mes) => MESES[partes(mes)[1] - 1]
export const anoMes = (mes: Mes) => partes(mes)[0]

/** "2026-06-26" → "26 jun 2026" */
export function formatarData(data: string): string {
  const [ano, , dia] = data.split('-')
  return `${dia} ${nomeMes(data).slice(0, 3)} ${ano}`
}

/** Meses com serviços mais os últimos 12, do mais recente para o mais antigo. */
export function mesesDisponiveis(servicos: readonly Servico[], dataHoje = hoje()): Mes[] {
  const [ano, mes] = partes(dataHoje)
  const recentes = Array.from({ length: 12 }, (_, i) => hoje(new Date(ano, mes - 1 - i, 1)).slice(0, 7))
  return [...new Set([...recentes, ...servicos.map((s) => s.data.slice(0, 7))])].sort().reverse()
}

/** Mês atual, ou o último com serviços quando o atual ainda está vazio. */
export function mesInicial(servicos: readonly Servico[], dataHoje = hoje()): Mes {
  const atual = dataHoje.slice(0, 7)
  const comServicos = servicos.map((s) => s.data.slice(0, 7)).sort()
  return comServicos.includes(atual) ? atual : (comServicos.at(-1) ?? atual)
}

export const ordenarRecentes = (servicos: readonly Servico[]) =>
  [...servicos].sort((a, b) => b.data.localeCompare(a.data))

export interface Semana extends ResumoFinanceiro {
  rotulo: string
}

/** "2026-06" (mês), "2026" (ano) ou "" (todo o período). */
export type Periodo = string

export function descreverPeriodo(periodo: Periodo): string {
  if (periodo === '') return 'Todo o período'
  if (periodo.length === 4) return `Ano de ${periodo}`
  return `${nomeMes(periodo)} de ${anoMes(periodo)}`
}

/** Anos com serviços, do mais recente para o mais antigo. */
export const anosDisponiveis = (servicos: readonly Servico[]) =>
  [...new Set(servicos.map((s) => s.data.slice(0, 4)))].sort().reverse()

/** Só serviços concluídos entram nos indicadores, com as despesas ligadas a eles. */
export function resumirPeriodo(
  servicos: readonly Servico[],
  despesas: readonly Despesa[],
  periodo: Periodo,
): ResumoFinanceiro & { servicos: Servico[]; concluidos: Servico[] } {
  const doPeriodo = ordenarRecentes(servicos.filter((s) => s.data.startsWith(periodo)))
  const concluidos = doPeriodo.filter((s) => s.status === 'concluido')
  return { servicos: doPeriodo, concluidos, ...resumirServicos(concluidos, despesas) }
}

export function resumirServicos(servicos: readonly Servico[], despesas: readonly Despesa[]) {
  const ids = new Set(servicos.map((s) => s.id))
  return calcularResumo(
    servicos.map((s) => s.valor),
    despesas.filter((d) => ids.has(d.servicoId)).map((d) => d.valor),
  )
}

export interface ResumoDoMes extends ResumoFinanceiro {
  servicos: Servico[]
  concluidos: number
  semanas: Semana[]
}

export function resumirMes(
  servicos: readonly Servico[],
  despesas: readonly Despesa[],
  mes: Mes,
): ResumoDoMes {
  const { concluidos, ...resumo } = resumirPeriodo(servicos, despesas, mes)
  const abreviado = nomeMes(mes).slice(0, 3)
  const semanas = [
    [1, 7],
    [8, 14],
    [15, 21],
    [22, ultimoDia(mes)],
  ].map(([inicio, fim]) => ({
    rotulo: `${doisDigitos(inicio)}–${doisDigitos(fim)} ${abreviado}`,
    ...resumirServicos(
      concluidos.filter((s) => {
        const dia = Number(s.data.slice(8))
        return dia >= inicio && dia <= fim
      }),
      despesas,
    ),
  }))
  return { ...resumo, concluidos: concluidos.length, semanas }
}
