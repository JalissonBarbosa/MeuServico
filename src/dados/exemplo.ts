import type { Despesa, Servico, Status } from '../dominio/tipos'

// Reproduz os números do protótipo aprovado (junho de 2026). Valores em reais.
const linhas: [string, string, string, number, number, Status][] = [
  ['Grade de proteção', 'Renata Lima', '29', 1200, 0, 'andamento'],
  ['Portão deslizante', 'Marcos Almeida', '26', 1800, 460, 'concluido'],
  ['Reforço de estrutura', 'Paulo Nunes', '23', 990, 520, 'concluido'],
  ['Corrimão sob medida', 'Helena Costa', '19', 1100, 420, 'concluido'],
  ['Suporte para toldo', 'Cliente exemplo', '16', 740, 280, 'concluido'],
  ['Grade de janela', 'Cliente exemplo', '13', 650, 250, 'concluido'],
  ['Conserto de portão', 'Cliente exemplo', '12', 480, 190, 'concluido'],
  ['Escada marinheiro', 'Cliente exemplo', '10', 600, 230, 'concluido'],
  ['Troca de fechadura', 'Cliente exemplo', '09', 400, 150, 'concluido'],
  ['Prateleira metálica', 'Cliente exemplo', '06', 520, 190, 'concluido'],
  ['Solda em grade', 'Cliente exemplo', '05', 380, 140, 'concluido'],
  ['Portão de garagem', 'Cliente exemplo', '03', 450, 170, 'concluido'],
  ['Ajuste de trilho', 'Cliente exemplo', '02', 340, 120, 'concluido'],
]

export const servicosExemplo: Servico[] = linhas.map(([nome, cliente, dia, valor, , status], i) => ({
  id: `exemplo-${i}`,
  nome,
  cliente,
  data: `2026-06-${dia}`,
  valor: valor * 100,
  status,
}))

export const despesasExemplo: Despesa[] = linhas.flatMap(([, , dia, , despesas], i) => {
  if (despesas === 0) return []
  const combustivel = 50
  const comum = { servicoId: `exemplo-${i}`, data: `2026-06-${dia}`, descricao: '' }
  return [
    { ...comum, id: `exemplo-${i}-a`, categoria: 'metalon', valor: (despesas - combustivel) * 100 },
    { ...comum, id: `exemplo-${i}-b`, categoria: 'combustivel', valor: combustivel * 100 },
  ]
})

export const ehExemplo = (servico: Servico) => servico.id.startsWith('exemplo-')
