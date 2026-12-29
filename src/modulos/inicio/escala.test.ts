import { expect, it } from 'vitest'
import { marcasDoEixo } from './escala'

it('usa as mesmas marcas do protótipo', () => {
  expect(marcasDoEixo([279_000, 62_000])).toEqual([0, 75_000, 150_000, 225_000, 300_000])
})

it('mostra prejuízo abaixo de zero e cobre todos os valores', () => {
  const marcas = marcasDoEixo([100_000, 150_000, -50_000])
  expect(marcas).toContain(0)
  expect(marcas[0]).toBeLessThanOrEqual(-50_000)
  expect(marcas.at(-1)).toBeGreaterThanOrEqual(150_000)
})

it('tem uma escala mesmo sem dados', () => {
  expect(marcasDoEixo([0, 0])).toEqual([0, 25_000, 50_000, 75_000, 100_000])
})
