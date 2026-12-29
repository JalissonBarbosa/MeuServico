import type { Centavos } from './financeiro'

export const STATUS = {
  andamento: 'Em andamento',
  concluido: 'Concluído',
  cancelado: 'Cancelado',
} as const

export type Status = keyof typeof STATUS

export interface Servico {
  id: string
  nome: string
  cliente: string
  /** Data no formato AAAA-MM-DD. Define em qual período o serviço entra. */
  data: string
  valor: Centavos
  status: Status
}

export interface Despesa {
  id: string
  servicoId: string
  categoria: string
  descricao: string
  data: string
  valor: Centavos
}

export const CATEGORIAS = {
  materiais: 'Materiais',
  metalon: 'Metalon',
  combustivel: 'Combustível',
  alimentacao: 'Alimentação',
  ajudantes: 'Ajudantes',
  ferramentas: 'Ferramentas',
  outras: 'Outras despesas',
} as const

export const nomeCategoria = (id: string) => CATEGORIAS[id as keyof typeof CATEGORIAS] ?? id

export const SEM_DESCRICAO = 'Despesa sem descrição'

/** O que identifica a despesa na tela: aquilo que foi comprado ou pago, não a categoria. */
export const tituloDespesa = (despesa: Despesa) => despesa.descricao.trim() || SEM_DESCRICAO
