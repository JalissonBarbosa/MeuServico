import { STATUS, type Despesa, type Servico } from '../dominio/tipos'
import { despesasExemplo, servicosExemplo } from './exemplo'

/**
 * Salvamento no próprio navegador (localStorage).
 * É o único arquivo que sabe onde os dados ficam: para usar um banco no futuro,
 * basta trocar este arquivo.
 */
export interface Dados {
  versao: 1
  /** Verdadeiro enquanto os dados ilustrativos estiverem carregados. */
  exemplo: boolean
  servicos: Servico[]
  despesas: Despesa[]
}

export const CHAVE = 'meu-servico:dados'
export const CHAVE_RECUPERACAO = 'meu-servico:recuperacao'

const VAZIO: Dados = { versao: 1, exemplo: false, servicos: [], despesas: [] }

const objeto = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null
const texto = (v: unknown) => typeof v === 'string'
const dinheiro = (v: unknown) => Number.isSafeInteger(v) && (v as number) >= 0
const data = (v: unknown) => typeof v === 'string' && /^\d{4}-(0[1-9]|1[0-2])-\d{2}$/.test(v)

function validar(v: unknown): Dados | null {
  if (!objeto(v) || v.versao !== 1 || !Array.isArray(v.servicos) || !Array.isArray(v.despesas)) {
    return null
  }
  const servicosOk = v.servicos.every(
    (s) =>
      objeto(s) && texto(s.id) && texto(s.nome) && texto(s.cliente) && data(s.data) &&
      dinheiro(s.valor) && texto(s.status) && Object.hasOwn(STATUS, s.status as string),
  )
  const despesasOk = v.despesas.every(
    (d) =>
      objeto(d) && texto(d.id) && texto(d.servicoId) && texto(d.categoria) &&
      texto(d.descricao) && data(d.data) && dinheiro(d.valor),
  )
  return servicosOk && despesasOk ? ({ ...v, exemplo: v.exemplo === true } as unknown as Dados) : null
}

function interpretar(conteudo: string): Dados | null {
  try {
    return validar(JSON.parse(conteudo))
  } catch {
    return null
  }
}

function ler(): Dados {
  try {
    const conteudo = localStorage.getItem(CHAVE)
    if (conteudo === null) return VAZIO
    const dados = interpretar(conteudo)
    if (dados) return dados
    // Conteúdo ilegível: guarda uma cópia antes que a próxima gravação o substitua.
    localStorage.setItem(CHAVE_RECUPERACAO, conteudo)
  } catch {
    // Navegador bloqueou o armazenamento; o erro aparece ao tentar salvar.
  }
  return VAZIO
}

let atual = ler()
const ouvintes = new Set<() => void>()
const avisar = () => ouvintes.forEach((ouvinte) => ouvinte())

// Outra aba do mesmo navegador salvou algo.
if (typeof window !== 'undefined') {
  window.addEventListener('storage', () => {
    atual = ler()
    avisar()
  })
}

function gravar(alterar: (dados: Dados) => Dados) {
  // Relê antes de alterar, para não apagar o que outra aba acabou de salvar.
  const novo = alterar(ler())
  try {
    localStorage.setItem(CHAVE, JSON.stringify(novo))
  } catch {
    throw new Error('O navegador não permitiu salvar. Saia da navegação anônima ou libere espaço.')
  }
  atual = novo
  avisar()
}

const novoId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`

function salvarEm<T extends { id: string }>(lista: T[], item: T): T[] {
  return lista.some((i) => i.id === item.id)
    ? lista.map((i) => (i.id === item.id ? item : i))
    : [...lista, item]
}

export const armazenamento = {
  obter: () => atual,

  assinar(ouvinte: () => void) {
    ouvintes.add(ouvinte)
    return () => void ouvintes.delete(ouvinte)
  },

  salvarServico(servico: Omit<Servico, 'id'> & { id?: string }): string {
    const id = servico.id ?? novoId()
    gravar((d) => ({ ...d, servicos: salvarEm(d.servicos, { ...servico, id }) }))
    return id
  },

  excluirServico(id: string) {
    gravar((d) => ({
      ...d,
      servicos: d.servicos.filter((s) => s.id !== id),
      despesas: d.despesas.filter((x) => x.servicoId !== id),
    }))
  },

  salvarDespesa(despesa: Omit<Despesa, 'id'> & { id?: string }) {
    const id = despesa.id ?? novoId()
    gravar((d) => ({ ...d, despesas: salvarEm(d.despesas, { ...despesa, id }) }))
  },

  excluirDespesa(id: string) {
    gravar((d) => ({ ...d, despesas: d.despesas.filter((x) => x.id !== id) }))
  },

  carregarExemplo() {
    gravar(() => ({ versao: 1, exemplo: true, servicos: servicosExemplo, despesas: despesasExemplo }))
  },

  apagarTudo() {
    gravar(() => VAZIO)
  },

  exportar: () => JSON.stringify(atual, null, 2),

  /** Substitui os dados pelos da cópia. Recusa arquivo inválido sem alterar nada. */
  importar(conteudo: string) {
    const dados = interpretar(conteudo)
    if (!dados) throw new Error('Este arquivo não é uma cópia válida do Meu Serviço.')
    gravar(() => dados)
  },
}
