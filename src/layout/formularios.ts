import { useOutletContext } from 'react-router'
import type { Despesa, Servico } from '../dominio/tipos'

/** Formulários abertos a partir de qualquer tela. */
export interface Formularios {
  abrirServico: (servico?: Servico) => void
  abrirDespesa: (inicial?: Despesa | { servicoId: string }) => void
}

export const useFormularios = () => useOutletContext<Formularios>()
