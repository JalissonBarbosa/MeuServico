import { ShieldCheck } from 'lucide-react'
import { Link } from 'react-router'
import { copiaAtrasada, marcarAvisoLido, useAvisoLido, useUltimaCopia } from '../dados/lembrete'
import { useDados } from '../dados/useDados'
import { ehExemplo } from '../dados/exemplo'
import { Botao } from './Botao'
import { Cartao } from './Cartao'

/** Explica uma vez onde os dados ficam e, depois, lembra da cópia quando ela está atrasada. */
export function AvisoDados() {
  const { servicos } = useDados()
  const lido = useAvisoLido()
  const ultimaCopia = useUltimaCopia()

  // Sem registros próprios não há o que proteger.
  if (servicos.every(ehExemplo)) return null
  if (lido && !copiaAtrasada(ultimaCopia)) return null

  return (
    <Cartao aria-label="Seus dados" className="flex flex-wrap items-center gap-x-4 gap-y-3 p-4">
      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-azul-claro text-grafico-faturamento">
        <ShieldCheck size={18} aria-hidden />
      </span>
      <div className="min-w-0 flex-[1_1_240px]">
        <h2 className="font-semibold">
          {lido ? 'Hora de guardar uma cópia' : 'Seus registros ficam neste aparelho'}
        </h2>
        <p className="text-secundario">
          {lido
            ? 'Leva poucos segundos e protege seus serviços e despesas.'
            : 'Só este navegador tem acesso a eles. Guarde uma cópia toda semana para não perder nada.'}
        </p>
      </div>
      <div className="flex flex-wrap gap-3">
        {!lido && (
          <Botao variante="secundario" onClick={marcarAvisoLido}>
            Entendi
          </Botao>
        )}
        <Link
          to="/configuracoes"
          className="inline-flex min-h-11 items-center rounded-controle border border-borda bg-white px-4 font-semibold hover:bg-cinza-claro">
          Fazer cópia
        </Link>
      </div>
    </Cartao>
  )
}
