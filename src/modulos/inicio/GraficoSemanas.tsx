import { formatarReais } from '../../dominio/financeiro'
import type { Semana } from '../../dominio/periodo'
import { marcasDoEixo } from './escala'

const SERIES = [
  { campo: 'faturamento', nome: 'Faturamento', cor: 'bg-grafico-faturamento' },
  { campo: 'despesas', nome: 'Despesas', cor: 'bg-grafico-despesas' },
  { campo: 'lucroEstimado', nome: 'Lucro', cor: 'bg-grafico-lucro' },
] as const

export function GraficoSemanas({ semanas }: { semanas: Semana[] }) {
  const marcas = marcasDoEixo(semanas.flatMap((s) => SERIES.map(({ campo }) => s[campo])))
  const minimo = marcas[0]
  const amplitude = marcas.at(-1)! - minimo
  const altura = (valor: number) => ((valor - minimo) / amplitude) * 100
  const zero = altura(0)

  return (
    <div>
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-apoio text-secundario">
        {SERIES.map(({ nome, cor }) => (
          <li key={nome} className="flex items-center gap-1.5">
            <span aria-hidden className={`size-2.5 rounded-[2px] ${cor}`} />
            {nome}
          </li>
        ))}
      </ul>

      <div className="relative mt-5 h-[165px]">
        {marcas.map((marca) => (
          <div
            key={marca}
            className="absolute inset-x-0 flex translate-y-1/2 items-center"
            style={{ bottom: `${altura(marca)}%` }}>
            <span className="w-13 text-apoio text-secundario">
              {(marca / 100).toLocaleString('pt-BR', { maximumFractionDigits: 0 })}
            </span>
            <span className={`flex-1 border-t ${marca === 0 ? 'border-[#cdd6e1]' : 'border-[#edf1f5]'}`} />
          </div>
        ))}
        <ul className="absolute inset-y-0 right-0 left-13 flex">
          {semanas.map((semana) => (
            <li
              key={semana.rotulo}
              className="relative flex flex-1 justify-center gap-1 px-1"
              title={SERIES.map(({ campo, nome }) => `${nome}: ${formatarReais(semana[campo])}`).join('\n')}>
              <span className="sr-only">
                {semana.rotulo}:{' '}
                {SERIES.map(({ campo, nome }) => `${nome} ${formatarReais(semana[campo])}`).join(', ')}
              </span>
              {SERIES.map(({ campo, cor }) => {
                const valor = semana[campo]
                return (
                  <span key={campo} aria-hidden className="relative w-full max-w-[21px]">
                    <span
                      className={`absolute inset-x-0 ${valor < 0 ? 'rounded-b-[3px]' : 'rounded-t-[3px]'} ${cor}`}
                      style={{
                        bottom: `${Math.min(zero, altura(valor))}%`,
                        height: `${Math.abs(altura(valor) - zero)}%`,
                      }}
                    />
                  </span>
                )
              })}
            </li>
          ))}
        </ul>
      </div>
      <ul aria-hidden className="mt-3 flex pl-13 text-center text-apoio text-secundario">
        {semanas.map(({ rotulo }) => (
          <li key={rotulo} className="flex-1">
            {rotulo}
          </li>
        ))}
      </ul>
    </div>
  )
}
