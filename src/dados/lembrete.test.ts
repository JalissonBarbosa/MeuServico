import { expect, it } from 'vitest'
import { copiaAtrasada } from './lembrete'

it('lembra da cópia quando não há nenhuma ou a última tem 7 dias ou mais', () => {
  const agora = Date.UTC(2026, 11, 29)
  const diasAtras = (n: number) => new Date(agora - n * 86_400_000).toISOString()
  expect(copiaAtrasada(null, agora)).toBe(true)
  expect(copiaAtrasada('texto inválido', agora)).toBe(true)
  expect(copiaAtrasada(diasAtras(6), agora)).toBe(false)
  expect(copiaAtrasada(diasAtras(7), agora)).toBe(true)
})
