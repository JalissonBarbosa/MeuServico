import { expect, it } from 'vitest'
import { SEM_DESCRICAO, tituloDespesa } from './tipos'

it.each([
  ['Metalon', 'Metalon'],
  ['  Gasolina ', 'Gasolina'],
  ['', SEM_DESCRICAO],
  ['   ', SEM_DESCRICAO],
])('despesa com descrição %j aparece como %j', (descricao, esperado) => {
  const despesa = { id: 'd', servicoId: 's', categoria: 'materiais', data: '2026-12-29', valor: 1 }
  expect(tituloDespesa({ ...despesa, descricao })).toBe(esperado)
})
