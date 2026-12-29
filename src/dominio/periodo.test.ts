import { expect, it } from 'vitest'
import { despesasExemplo, servicosExemplo } from '../dados/exemplo'
import { formatarData, hoje, mesesDisponiveis, mesInicial, resumirMes, ultimoDia } from './periodo'

it('reproduz os indicadores do protótipo aprovado', () => {
  const resumo = resumirMes(servicosExemplo, despesasExemplo, '2026-06')
  expect(resumo).toMatchObject({
    faturamento: 845_000,
    despesas: 312_000,
    lucroEstimado: 533_000,
    concluidos: 12,
  })
  expect(resumo.margemEstimada).toBeCloseTo(63.08, 1)
  expect(resumo.semanas.map((s) => s.rotulo)).toEqual([
    '01–07 jun', '08–14 jun', '15–21 jun', '22–30 jun',
  ])
  expect(resumo.semanas.reduce((t, s) => t + s.faturamento, 0)).toBe(845_000)
  expect(resumo.servicos[0].nome).toBe('Grade de proteção')
})

it('ignora serviços em andamento, cancelados e as despesas deles', () => {
  const base = { nome: 'x', cliente: '', data: '2026-06-10', valor: 100 }
  const resumo = resumirMes(
    [
      { ...base, id: 'a', status: 'concluido' },
      { ...base, id: 'b', status: 'andamento' },
      { ...base, id: 'c', status: 'cancelado' },
    ],
    ['a', 'b', 'c'].map((servicoId) => ({
      id: servicoId, servicoId, categoria: 'outras', descricao: '', data: '2026-06-10', valor: 10,
    })),
    '2026-06',
  )
  expect(resumo).toMatchObject({ faturamento: 100, despesas: 10, concluidos: 1 })
  expect(resumo.servicos).toHaveLength(3)
})

it('trata datas e meses', () => {
  expect(ultimoDia('2028-02')).toBe(29)
  expect(formatarData('2026-06-09')).toBe('09 jun 2026')
  // 23h30 no horário local continua sendo o mesmo dia.
  expect(hoje(new Date(2026, 11, 31, 23, 30))).toBe('2026-12-31')
  expect(mesesDisponiveis([], '2026-02-15').slice(0, 3)).toEqual(['2026-02', '2026-01', '2025-12'])
  expect(mesInicial(servicosExemplo, '2026-12-29')).toBe('2026-06')
  expect(mesInicial([], '2026-12-29')).toBe('2026-12')
})
