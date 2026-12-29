/** Marcas "redondas" do eixo do gráfico. Vai abaixo de zero quando há prejuízo. */
export function marcasDoEixo(valores: readonly number[]): number[] {
  const maior = Math.max(0, ...valores)
  const menor = Math.min(0, ...valores)
  // Sem dados, usa a escala de R$ 0 a R$ 1.000.
  const bruto = (maior - menor || 100_000) / 4
  const potencia = 10 ** Math.floor(Math.log10(bruto))
  const passo = [1, 1.5, 2, 2.5, 5, 7.5, 10].find((f) => f * potencia >= bruto)! * potencia
  const inicio = Math.floor(menor / passo)
  const fim = Math.max(Math.ceil(maior / passo), inicio + 4)
  return Array.from({ length: fim - inicio + 1 }, (_, i) => (inicio + i) * passo)
}
