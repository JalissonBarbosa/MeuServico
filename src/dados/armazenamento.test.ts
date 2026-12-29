import { beforeEach, expect, it, vi } from 'vitest'

const memoria = new Map<string, string>()
vi.stubGlobal('localStorage', {
  getItem: (k: string) => memoria.get(k) ?? null,
  setItem: (k: string, v: string) => void memoria.set(k, v),
})

/** Recarrega o módulo: equivale a fechar e abrir o navegador. */
async function abrir() {
  vi.resetModules()
  return (await import('./armazenamento')).armazenamento
}

const servico = {
  nome: 'Portão', cliente: 'Ana', data: '2026-06-01', valor: 100_000, status: 'concluido' as const,
}
const despesa = { categoria: 'metalon', descricao: '', data: '2026-06-01', valor: 20_000 }

beforeEach(() => memoria.clear())

it('mantém os dados depois de fechar e abrir', async () => {
  const a = await abrir()
  const id = a.salvarServico(servico)
  a.salvarDespesa({ ...despesa, servicoId: id })
  const b = await abrir()
  expect(b.obter().servicos).toEqual([{ ...servico, id }])
  expect(b.obter().despesas).toHaveLength(1)
})

it('edita sem duplicar e exclui junto com as despesas', async () => {
  const a = await abrir()
  const id = a.salvarServico(servico)
  a.salvarDespesa({ ...despesa, servicoId: id })
  a.salvarServico({ ...servico, id, nome: 'Grade' })
  expect(a.obter().servicos.map((s) => s.nome)).toEqual(['Grade'])
  a.excluirServico(id)
  expect(a.obter()).toMatchObject({ servicos: [], despesas: [] })
})

it('não perde o que outra aba salvou', async () => {
  const aba1 = await abrir()
  const aba2 = await abrir()
  aba1.salvarServico(servico)
  aba2.salvarServico({ ...servico, nome: 'Grade' })
  expect((await abrir()).obter().servicos).toHaveLength(2)
})

it('restaura uma cópia e recusa arquivo inválido sem alterar nada', async () => {
  const a = await abrir()
  a.salvarServico(servico)
  const copia = a.exportar()
  a.apagarTudo()
  a.importar(copia)
  expect(a.obter().servicos).toHaveLength(1)
  expect(() => a.importar('{"versao":1,"servicos":[{}],"despesas":[]}')).toThrow('cópia válida')
  expect(() => a.importar('lixo')).toThrow('cópia válida')
  expect(a.obter().servicos).toHaveLength(1)
})

it('guarda uma cópia quando os dados salvos estão ilegíveis', async () => {
  memoria.set('meu-servico:dados', '{quebrado')
  expect((await abrir()).obter().servicos).toEqual([])
  expect(memoria.get('meu-servico:recuperacao')).toBe('{quebrado')
})
