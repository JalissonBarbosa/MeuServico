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

it('confere e restaura uma cópia, e recusa cópia inválida sem alterar nada', async () => {
  const a = await abrir()
  const id = a.salvarServico(servico)
  a.salvarDespesa({ ...despesa, servicoId: id })
  const antes = a.obter()
  const copia = a.exportar()
  a.apagarTudo()
  const lida = a.lerCopia(copia)
  expect(a.obter().servicos).toEqual([])
  a.restaurar(lida)
  expect(a.obter()).toEqual(antes)

  const orfa = JSON.stringify({ ...antes, servicos: [] })
  const repetido = JSON.stringify({ ...antes, servicos: [...antes.servicos, ...antes.servicos] })
  for (const ruim of ['lixo', '{"versao":1,"servicos":[{}],"despesas":[]}', orfa, repetido]) {
    expect(() => a.lerCopia(ruim)).toThrow('cópia completa')
  }
  expect(a.obter()).toEqual(antes)
})

it('recusa data inválida sem afetar os registros salvos', async () => {
  const a = await abrir()
  a.salvarServico(servico)
  expect(() => a.salvarServico({ ...servico, data: '20260-12-29' })).toThrow('confira a data')
  expect((await abrir()).obter().servicos).toHaveLength(1)
})

it('um registro com defeito, criado na versão 0.1.0, não esconde os outros', async () => {
  const conteudo = JSON.stringify({
    versao: 1,
    exemplo: false,
    servicos: [{ ...servico, id: 'bom' }, { ...servico, id: 'ruim', data: '20260-12-29' }],
    despesas: [],
  })
  memoria.set('meu-servico:dados', conteudo)
  expect((await abrir()).obter().servicos.map((s) => s.id)).toEqual(['bom'])
  expect(memoria.get('meu-servico:recuperacao')).toBe(conteudo)
})

it('não cria despesa para serviço excluído em outra aba', async () => {
  const aba1 = await abrir()
  const id = aba1.salvarServico(servico)
  const aba2 = await abrir()
  aba1.excluirServico(id)
  expect(() => aba2.salvarDespesa({ ...despesa, servicoId: id })).toThrow('foi excluído')
  expect((await abrir()).obter().despesas).toEqual([])
})

it('remove só os exemplos e mantém o que o usuário cadastrou', async () => {
  const a = await abrir()
  a.carregarExemplo()
  const id = a.salvarServico(servico)
  a.salvarDespesa({ ...despesa, servicoId: id })
  expect(a.obter().servicos).toHaveLength(14)
  a.removerExemplos()
  expect(a.obter()).toMatchObject({ exemplo: false, servicos: [{ id }], despesas: [{ servicoId: id }] })
  expect(a.obter().despesas).toHaveLength(1)
})

it('guarda uma cópia quando os dados salvos estão ilegíveis', async () => {
  memoria.set('meu-servico:dados', '{quebrado')
  expect((await abrir()).obter().servicos).toEqual([])
  expect(memoria.get('meu-servico:recuperacao')).toBe('{quebrado')
})
