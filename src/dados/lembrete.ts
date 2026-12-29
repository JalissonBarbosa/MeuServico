import { useSyncExternalStore } from 'react'

/** Preferências deste navegador. Ficam separadas para nunca tocar nos registros. */
const CHAVE_COPIA = 'meu-servico:ultima-copia'
const CHAVE_AVISO = 'meu-servico:aviso-lido'
const DIAS = 7

const ouvintes = new Set<() => void>()

const ler = (chave: string) => {
  try {
    return localStorage.getItem(chave)
  } catch {
    return null
  }
}

const gravar = (chave: string, valor: string) => {
  try {
    localStorage.setItem(chave, valor)
  } catch {
    // Sem armazenamento, o lembrete apenas volta a aparecer.
  }
  ouvintes.forEach((ouvinte) => ouvinte())
}

const assinar = (ouvinte: () => void) => {
  ouvintes.add(ouvinte)
  return () => void ouvintes.delete(ouvinte)
}

export const registrarCopia = () => gravar(CHAVE_COPIA, new Date().toISOString())
export const marcarAvisoLido = () => gravar(CHAVE_AVISO, 'sim')

export const useUltimaCopia = () => useSyncExternalStore(assinar, () => ler(CHAVE_COPIA))
export const useAvisoLido = () => useSyncExternalStore(assinar, () => ler(CHAVE_AVISO)) !== null

export const copiaAtrasada = (ultima: string | null, agora = Date.now()) =>
  ultima === null || !(agora - Date.parse(ultima) < DIAS * 24 * 60 * 60 * 1000)
