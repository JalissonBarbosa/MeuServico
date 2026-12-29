import { useSyncExternalStore } from 'react'
import { armazenamento } from './armazenamento'

/** Dados sempre atualizados na tela, inclusive quando outra aba salva. */
export const useDados = () => useSyncExternalStore(armazenamento.assinar, armazenamento.obter)
