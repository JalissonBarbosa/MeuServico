import { useState } from 'react'
import { Botao } from '../../componentes/Botao'
import { Janela } from '../../componentes/Janela'
import { armazenamento, type Dados } from '../../dados/armazenamento'
import { mensagemDe } from '../../dados/erros'
import { useDados } from '../../dados/useDados'

const contar = (d: Dados) => `${d.servicos.length} serviço(s) e ${d.despesas.length} despesa(s)`

/** Aceita o arquivo baixado ou o texto copiado, e mostra o conteúdo antes de substituir. */
export function RestaurarCopia({ aoFechar, aoRestaurar }: { aoFechar: () => void; aoRestaurar: () => void }) {
  const atuais = useDados()
  const [texto, setTexto] = useState('')
  const [copia, setCopia] = useState<Dados | null>(null)
  const [erro, setErro] = useState('')

  function conferir(conteudo: string) {
    try {
      setCopia(armazenamento.lerCopia(conteudo))
      setErro('')
    } catch (e) {
      setErro(mensagemDe(e))
    }
  }

  if (copia) {
    return (
      <Janela titulo="Restaurar esta cópia?" aoFechar={aoFechar}>
        <p className="text-secundario">
          A cópia tem <b className="text-tinta">{contar(copia)}</b>. Ela vai substituir o que está neste
          navegador agora: <b className="text-tinta">{contar(atuais)}</b>. Não dá para desfazer.
        </p>
        {erro && <p role="alert" className="mt-3 text-vermelho">{erro}</p>}
        <div className="mt-6 flex justify-end gap-3">
          <Botao variante="secundario" onClick={aoFechar}>
            Cancelar
          </Botao>
          <Botao
            variante="perigo"
            onClick={() => {
              try {
                armazenamento.restaurar(copia)
                aoRestaurar()
              } catch (e) {
                setErro(mensagemDe(e))
              }
            }}>
            Substituir dados
          </Botao>
        </div>
      </Janela>
    )
  }

  return (
    <Janela titulo="Restaurar cópia" aoFechar={aoFechar}>
      <div className="flex flex-col gap-4">
        <label className="flex flex-col gap-1.5 font-semibold">
          Arquivo da cópia
          <input
            type="file"
            accept=".json,application/json"
            className="w-full min-w-0 font-normal file:mr-3 file:min-h-11 file:cursor-pointer file:rounded-controle file:border file:border-solid file:border-borda file:bg-white file:px-4 file:font-semibold"
            onChange={async (e) => {
              const arquivo = e.target.files?.[0]
              if (arquivo) conferir(await arquivo.text())
            }}
          />
        </label>
        <label className="flex flex-col gap-1.5 font-semibold">
          Ou cole aqui os dados copiados
          <textarea
            rows={4}
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            className="w-full rounded-controle border border-borda p-3 text-base font-normal sm:text-corpo"
          />
        </label>
        {erro && <p role="alert" className="text-vermelho">{erro}</p>}
        <div className="flex justify-end gap-3">
          <Botao variante="secundario" onClick={aoFechar}>
            Cancelar
          </Botao>
          <Botao disabled={!texto.trim()} onClick={() => conferir(texto)}>
            Conferir
          </Botao>
        </div>
      </div>
    </Janela>
  )
}
