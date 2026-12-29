import { useState } from 'react'
import { mensagemDe } from '../dados/erros'
import { Botao } from './Botao'
import { Janela } from './Janela'

interface Props {
  titulo: string
  texto: string
  acao: string
  aoConfirmar: () => void
  aoFechar: () => void
}

export function Confirmacao({ titulo, texto, acao, aoConfirmar, aoFechar }: Props) {
  const [erro, setErro] = useState('')
  return (
    <Janela titulo={titulo} aoFechar={aoFechar}>
      <p className="text-secundario">{texto}</p>
      {erro && <p role="alert" className="mt-3 text-vermelho">{erro}</p>}
      <div className="mt-6 flex justify-end gap-3">
        <Botao variante="secundario" onClick={aoFechar}>
          Cancelar
        </Botao>
        <Botao
          variante="perigo"
          onClick={() => {
            try {
              aoConfirmar()
              aoFechar()
            } catch (e) {
              setErro(mensagemDe(e))
            }
          }}>
          {acao}
        </Botao>
      </div>
    </Janela>
  )
}
