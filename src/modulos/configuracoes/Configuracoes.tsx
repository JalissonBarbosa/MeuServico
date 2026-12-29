import { Copy, Download, Trash2, Upload } from 'lucide-react'
import { useRef, useState } from 'react'
import { Botao } from '../../componentes/Botao'
import { Cabecalho } from '../../componentes/Cabecalho'
import { Cartao } from '../../componentes/Cartao'
import { Confirmacao } from '../../componentes/Confirmacao'
import { armazenamento } from '../../dados/armazenamento'
import { mensagemDe } from '../../dados/erros'
import { useDados } from '../../dados/useDados'
import { hoje } from '../../dominio/periodo'
import { CATEGORIAS } from '../../dominio/tipos'
import { version } from '../../../package.json'

export function Configuracoes() {
  const { servicos, despesas } = useDados()
  const arquivo = useRef<HTMLInputElement>(null)
  const [aviso, setAviso] = useState<{ texto: string; erro?: boolean } | null>(null)
  const [copiaLida, setCopiaLida] = useState<string | null>(null)
  const [apagar, setApagar] = useState(false)

  function baixar() {
    const url = URL.createObjectURL(new Blob([armazenamento.exportar()], { type: 'application/json' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `meu-servico-${hoje()}.json`
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 10_000)
  }

  async function copiar() {
    try {
      await navigator.clipboard.writeText(armazenamento.exportar())
      setAviso({ texto: 'Dados copiados. Cole em uma mensagem ou nota para guardar.' })
    } catch {
      setAviso({ texto: 'O navegador não permitiu copiar.', erro: true })
    }
  }

  return (
    <>
      <Cabecalho rotulo="Configurações" titulo="Configurações" />

      <Cartao className="p-5">
        <h2 className="text-secao font-semibold">Seus dados</h2>
        <p className="mt-1 max-w-[70ch] text-secundario">
          Serviços: {servicos.length}. Despesas: {despesas.length}. Tudo fica salvo <b>só neste navegador</b>:
          não aparece em outro aparelho e some se os dados do navegador forem limpos. Guarde uma cópia
          com frequência.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Botao onClick={baixar}>
            <Download size={16} aria-hidden /> Baixar cópia
          </Botao>
          <Botao variante="secundario" onClick={copiar}>
            <Copy size={16} aria-hidden /> Copiar dados
          </Botao>
          <Botao variante="secundario" onClick={() => arquivo.current?.click()}>
            <Upload size={16} aria-hidden /> Restaurar cópia
          </Botao>
          <Botao variante="perigo" onClick={() => setApagar(true)}>
            <Trash2 size={16} aria-hidden /> Apagar tudo
          </Botao>
          <input
            ref={arquivo}
            type="file"
            accept=".json,application/json"
            aria-label="Arquivo da cópia"
            className="hidden"
            onChange={async (e) => {
              const escolhido = e.target.files?.[0]
              e.target.value = ''
              if (escolhido) setCopiaLida(await escolhido.text())
            }}
          />
        </div>
        {aviso && (
          <p role="status" className={`mt-3 ${aviso.erro ? 'text-vermelho' : 'text-verde'}`}>
            {aviso.texto}
          </p>
        )}
      </Cartao>

      <Cartao className="p-5">
        <h2 className="text-secao font-semibold">Categorias de despesas</h2>
        <ul className="mt-3 flex flex-wrap gap-2">
          {Object.values(CATEGORIAS).map((nome) => (
            <li key={nome} className="rounded-lg bg-cinza-claro px-3 py-1.5 font-medium">
              {nome}
            </li>
          ))}
        </ul>
      </Cartao>

      <p className="text-apoio text-secundario">Meu Serviço, versão {version}</p>

      {copiaLida !== null && (
        <Confirmacao
          titulo="Restaurar esta cópia?"
          texto="Os dados atuais deste navegador serão substituídos pelos da cópia."
          acao="Substituir dados"
          aoFechar={() => setCopiaLida(null)}
          aoConfirmar={() => {
            try {
              armazenamento.importar(copiaLida)
              setAviso({ texto: 'Cópia restaurada.' })
            } catch (e) {
              setAviso({ texto: mensagemDe(e), erro: true })
            }
          }}
        />
      )}
      {apagar && (
        <Confirmacao
          titulo="Apagar todos os dados?"
          texto="Todos os serviços e despesas deste navegador serão apagados. Não dá para desfazer."
          acao="Apagar tudo"
          aoFechar={() => setApagar(false)}
          aoConfirmar={() => {
            armazenamento.apagarTudo()
            setAviso({ texto: 'Dados apagados.' })
          }}
        />
      )}
    </>
  )
}
