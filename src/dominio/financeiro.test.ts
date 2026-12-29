import { describe, expect, it } from 'vitest'
import { calcularResumo, formatarMargem, formatarReais, lerReais } from './financeiro'

describe('calcularResumo', () => {
  it('confere com o exemplo da Missão 001', () => {
    expect(calcularResumo([100_000], [20_000, 5_000, 10_000, 15_000])).toEqual({
      faturamento: 100_000,
      despesas: 50_000,
      lucroEstimado: 50_000,
      margemEstimada: 50,
    })
  })

  it('calcula a margem do período pelo total, não pela média das margens', () => {
    expect(calcularResumo([100_000, 300_000], [100_000]).margemEstimada).toBe(75)
  })

  it('mostra prejuízo com valores negativos', () => {
    const resumo = calcularResumo([100_000], [150_000])
    expect(resumo.lucroEstimado).toBe(-50_000)
    expect(resumo.margemEstimada).toBe(-50)
  })

  it('não inventa margem sem valor cobrado', () => {
    expect(calcularResumo([], [3_000]).margemEstimada).toBeNull()
  })
})

it('formata reais e margem como no protótipo', () => {
  const texto = (valor: number) => formatarReais(valor).replace(/\s/g, ' ')
  expect(texto(845_000)).toBe('R$ 8.450')
  expect(texto(123_456)).toBe('R$ 1.234,56')
  expect(formatarMargem(63.0769)).toBe('63,1%')
  expect(formatarMargem(null)).toBe('—')
})

it.each([
  ['1200', 120_000],
  ['1.200', 120_000],
  ['1.234,56', 123_456],
  ['R$ 45,9', 4_590],
  ['12.50', 1_250],
  ['', null],
  ['abc', null],
  ['-10', null],
  ['1,234', null],
])('lê %j como %j centavos', (texto, esperado) => {
  expect(lerReais(texto)).toBe(esperado)
})
