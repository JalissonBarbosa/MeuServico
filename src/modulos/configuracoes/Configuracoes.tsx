import { Copy, Download, Trash2, Upload } from 'lucide-react'
import { useState } from 'react'
import { version } from '../../../package.json'
import { Botao } from '../../componentes/Botao'
import { Cabecalho } from '../../componentes/Cabecalho'
import { Cartao } from '../../componentes/Cartao'
import { Confirmacao } from '../../componentes/Confirmacao'
import { armazenamento } from '../../dados/armazenamento'
import { registrarCopia, useUltimaCopia } from '../../dados/lembrete'
import { useDados } from '../../dados/useDados'
import { formatarData, hoje } from '../../dominio/periodo'
import { CATEGORIAS } from '../../dominio/tipos'
import { useFormularios } from '../../layout/formularios'
import { RestaurarCopia } from './RestaurarCopia'

const ORIENTACOES = [
  ['Onde ficam', 'Seus registros são salvos no navegador que você está usando agora.'],
  ['Outro aparelho', 'Celular e computador não trocam dados sozinhos. Use sempre o mesmo.'],
  ['Cuidado ao limpar', 'Apagar os dados do navegador também apaga seus registros.'],
  ['Guarde cópias', 'Baixe uma cópia por semana e envie para você mesmo por e-mail ou mensagem.'],
  ['Se precisar voltar', 'Use Restaurar cópia aqui mesmo, neste ou em outro aparelho.'],
  [
    'No iPhone',
    'Antes de começar, adicione o site à Tela de Início e abra sempre por lá. No Safari, sites sem uso por alguns dias podem perder os registros.',
  ],
]

export function Configuracoes() {
  const { servicos, despesas, exemplo } = useDados()
  const ultimaCopia = useUltimaCopia()
  const { avisar } = useFormularios()
  const [janela, setJanela] = useState<'restaurar' | 'exemplos' | 'apagar' | null>(null)
  const [erro, setErro] = useState('')
  const vazio = servicos.length === 0

  function baixar() {
    const url = URL.createObjectURL(new Blob([armazenamento.exportar()], { type: 'application/json' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `meu-servico-${hoje()}.json`
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 10_000)
    registrarCopia()
    setErro('')
  }

  async function copiar() {
    try {
      await navigator.clipboard.writeText(armazenamento.exportar())
      registrarCopia()
      setErro('')
      avisar('Dados copiados. Cole em uma mensagem para guardar.')
    } catch {
      setErro('O navegador não permitiu copiar. Use Baixar cópia.')
    }
  }

  return (
    <>
      <Cabecalho rotulo="Configurações" titulo="Configurações" />

      <Cartao className="p-4 sm:p-5">
        <h2 className="text-secao font-semibold">Cópia de segurança</h2>
        <p className="mt-1 text-secundario">
          Neste navegador: {servicos.length} serviço(s) e {despesas.length} despesa(s). Última cópia:{' '}
          {ultimaCopia ? formatarData(hoje(new Date(ultimaCopia))) : 'nenhuma ainda'}.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Botao onClick={baixar} disabled={vazio}>
            <Download size={16} aria-hidden /> Baixar cópia
          </Botao>
          <Botao variante="secundario" onClick={copiar} disabled={vazio}>
            <Copy size={16} aria-hidden /> Copiar dados
          </Botao>
          <Botao variante="secundario" onClick={() => setJanela('restaurar')}>
            <Upload size={16} aria-hidden /> Restaurar cópia
          </Botao>
        </div>
        {erro && <p role="alert" className="mt-3 text-vermelho">{erro}</p>}
      </Cartao>

      <Cartao className="p-4 sm:p-5">
        <h2 className="text-secao font-semibold">Como seus dados são guardados</h2>
        <dl className="mt-3 grid gap-x-8 gap-y-4 md:grid-cols-2">
          {ORIENTACOES.map(([titulo, texto]) => (
            <div key={titulo}>
              <dt className="font-semibold">{titulo}</dt>
              <dd className="text-secundario">{texto}</dd>
            </div>
          ))}
        </dl>
      </Cartao>

      <Cartao className="p-4 sm:p-5">
        <h2 className="text-secao font-semibold">Categorias de despesas</h2>
        <ul className="mt-3 flex flex-wrap gap-2">
          {Object.values(CATEGORIAS).map((nome) => (
            <li key={nome} className="rounded-lg bg-cinza-claro px-3 py-1.5 font-medium">
              {nome}
            </li>
          ))}
        </ul>
      </Cartao>

      {!vazio && (
        <Cartao className="p-4 sm:p-5">
          <h2 className="text-secao font-semibold">Limpar registros</h2>
          <div className="mt-3 flex flex-wrap gap-3">
            {exemplo && (
              <Botao variante="secundario" onClick={() => setJanela('exemplos')}>
                Remover só os exemplos
              </Botao>
            )}
            <Botao variante="perigo" onClick={() => setJanela('apagar')}>
              <Trash2 size={16} aria-hidden /> Apagar tudo
            </Botao>
          </div>
        </Cartao>
      )}

      <p className="text-apoio text-secundario">Meu Serviço, versão {version}</p>

      {janela === 'restaurar' && (
        <RestaurarCopia
          aoFechar={() => setJanela(null)}
          aoRestaurar={() => {
            setJanela(null)
            avisar('Cópia restaurada.')
          }}
        />
      )}
      {janela === 'exemplos' && (
        <Confirmacao
          titulo="Remover os exemplos?"
          texto="Os serviços de exemplo e as despesas deles serão apagados. Os serviços que você cadastrou continuam."
          acao="Remover exemplos"
          aoFechar={() => setJanela(null)}
          aoConfirmar={() => {
            armazenamento.removerExemplos()
            avisar('Exemplos removidos.')
          }}
        />
      )}
      {janela === 'apagar' && (
        <Confirmacao
          titulo="Apagar todos os registros?"
          texto={`Serão apagados ${servicos.length} serviço(s) e ${despesas.length} despesa(s). Não dá para desfazer. Se quiser guardá-los, cancele e baixe uma cópia antes.`}
          acao="Apagar tudo"
          aoFechar={() => setJanela(null)}
          aoConfirmar={() => {
            armazenamento.apagarTudo()
            avisar('Registros apagados.')
          }}
        />
      )}
    </>
  )
}
