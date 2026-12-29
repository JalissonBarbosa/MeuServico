/** Valores monetários são sempre inteiros em centavos, para não acumular erro de arredondamento. */
export type Centavos = number

export interface ResumoFinanceiro {
  faturamento: Centavos
  despesas: Centavos
  lucroEstimado: Centavos
  /** Percentual (ex.: 50). Nulo quando não há valor cobrado. */
  margemEstimada: number | null
}

const somar = (valores: readonly Centavos[]) => valores.reduce((total, valor) => total + valor, 0)

/**
 * Único lugar que calcula lucro e margem. Vale para um serviço ou para um período inteiro.
 * É uma estimativa: não equivale a lucro líquido contábil.
 */
export function calcularResumo(
  valoresCobrados: readonly Centavos[],
  valoresDespesas: readonly Centavos[],
): ResumoFinanceiro {
  const faturamento = somar(valoresCobrados)
  const despesas = somar(valoresDespesas)
  const lucroEstimado = faturamento - despesas
  return {
    faturamento,
    despesas,
    lucroEstimado,
    margemEstimada: faturamento === 0 ? null : (lucroEstimado / faturamento) * 100,
  }
}

const inteiro = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  maximumFractionDigits: 0,
})
const comCentavos = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

/** Como no protótipo, só mostra centavos quando existem: "R$ 1.800" ou "R$ 45,90". */
export const formatarReais = (valor: Centavos) =>
  (valor % 100 === 0 ? inteiro : comCentavos).format(valor / 100)

export const formatarMargem = (margem: number | null) =>
  margem === null
    ? '—'
    : `${margem.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`

/** Lê o que a pessoa digitou ("1.200", "45,90", "R$ 1.234,56"). Nulo se não for um valor válido. */
export function lerReais(texto: string): Centavos | null {
  let limpo = texto.replace(/[R$\s]/g, '')
  if (limpo.includes(',')) limpo = limpo.replace(/\./g, '').replace(',', '.')
  // Sem vírgula, ponto seguido de três dígitos separa milhar: "1.200" é mil e duzentos.
  else if (/^\d{1,3}(\.\d{3})+$/.test(limpo)) limpo = limpo.replace(/\./g, '')
  if (!/^\d{1,9}(\.\d{1,2})?$/.test(limpo)) return null
  return Math.round(Number(limpo) * 100)
}

/** Valor pronto para editar em um campo: 4590 → "45,90". Sempre legível por lerReais. */
export const paraCampo = (valor: Centavos) =>
  valor % 100 === 0 ? String(valor / 100) : (valor / 100).toFixed(2).replace('.', ',')
