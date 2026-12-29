import { dataValida } from '../dominio/periodo'
import { STATUS, type Despesa, type Servico } from '../dominio/tipos'
import { despesasExemplo, ehExemplo, servicosExemplo } from './exemplo'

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
const data = (v: unknown) => typeof v === 'string' && dataValida(v)

const servicoValido = (s: unknown): s is Servico =>
  objeto(s) && texto(s.id) && texto(s.nome) && texto(s.cliente) && data(s.data) &&
  dinheiro(s.valor) && texto(s.status) && Object.hasOwn(STATUS, s.status as string)

const despesaValida = (d: unknown): d is Despesa =>
  objeto(d) && texto(d.id) && texto(d.servicoId) && texto(d.categoria) &&
  texto(d.descricao) && data(d.data) && dinheiro(d.valor)

/** Separa o que é aproveitável. Despesa sem o serviço dela não é. */
function interpretar(conteudo: string): { dados: Dados; integro: boolean } | null {
  let v: unknown
  try {
    v = JSON.parse(conteudo)
  } catch {
    return null
  }
  if (!objeto(v) || v.versao !== 1 || !Array.isArray(v.servicos) || !Array.isArray(v.despesas)) {
    return null
  }
  const servicos = v.servicos.filter(servicoValido)
  const ids = new Set(servicos.map((s) => s.id))
  const despesas = v.despesas.filter(despesaValida).filter((d) => ids.has(d.servicoId))
  return {
    dados: { versao: 1, exemplo: servicos.some(ehExemplo), servicos, despesas },
    integro:
      servicos.length === v.servicos.length &&
      despesas.length === v.despesas.length &&
      ids.size === servicos.length &&
      new Set(despesas.map((d) => d.id)).size === despesas.length,
  }
}

function ler(): Dados {
  try {
    const conteudo = localStorage.getItem(CHAVE)
    if (conteudo === null) return VAZIO
    const lido = interpretar(conteudo)
    // Um registro com defeito não pode esconder os outros. Guarda uma cópia do
    // conteúdo original antes que a próxima gravação o substitua.
    if (!lido?.integro) localStorage.setItem(CHAVE_RECUPERACAO, conteudo)
    return lido?.dados ?? VAZIO
  } catch {
    // Navegador bloqueou o armazenamento; o erro aparece ao tentar salvar.
    return VAZIO
  }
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
  const conteudo = JSON.stringify(novo)
  // Nunca grava algo que não conseguiria ler depois.
  if (!interpretar(conteudo)?.integro) {
    throw new Error('Não foi possível salvar: confira a data e o valor informados.')
  }
  try {
    localStorage.setItem(CHAVE, conteudo)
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
    gravar((d) => {
      if (!d.servicos.some((s) => s.id === despesa.servicoId)) {
        throw new Error('O serviço desta despesa foi excluído. Escolha outro serviço.')
      }
      return { ...d, despesas: salvarEm(d.despesas, { ...despesa, id }) }
    })
  },

  excluirDespesa(id: string) {
    gravar((d) => ({ ...d, despesas: d.despesas.filter((x) => x.id !== id) }))
  },

  carregarExemplo() {
    gravar(() => ({ versao: 1, exemplo: true, servicos: servicosExemplo, despesas: despesasExemplo }))
  },

  /** Remove só os serviços de exemplo e as despesas deles. O que o usuário cadastrou fica. */
  removerExemplos() {
    gravar((d) => {
      const servicos = d.servicos.filter((s) => !ehExemplo(s))
      const ids = new Set(servicos.map((s) => s.id))
      return { ...d, exemplo: false, servicos, despesas: d.despesas.filter((x) => ids.has(x.servicoId)) }
    })
  },

  apagarTudo() {
    gravar(() => VAZIO)
  },

  exportar: () => JSON.stringify(atual, null, 2),

  /** Lê uma cópia sem alterar nada, para o usuário conferir antes de restaurar. */
  lerCopia(conteudo: string): Dados {
    const lido = interpretar(conteudo)
    if (!lido?.integro) throw new Error('Isto não é uma cópia completa do Meu Serviço.')
    return lido.dados
  },

  /** Substitui os dados atuais pelos da cópia. */
  restaurar(copia: Dados) {
    gravar(() => copia)
  },
}
