import { useState, type FormEvent } from 'react'
import { Botao } from '../../componentes/Botao'
import { Campo, Selecao } from '../../componentes/Campo'
import { Janela } from '../../componentes/Janela'
import { armazenamento } from '../../dados/armazenamento'
import { mensagemDe } from '../../dados/erros'
import { lerReais, paraCampo } from '../../dominio/financeiro'
import { DATA_MAXIMA, DATA_MINIMA, dataValida, hoje } from '../../dominio/periodo'
import { STATUS, type Servico, type Status } from '../../dominio/tipos'

interface Props {
  servico?: Servico
  aoFechar: () => void
  aoSalvar: (id: string) => void
}

export function FormServico({ servico, aoFechar, aoSalvar }: Props) {
  const [nome, setNome] = useState(servico?.nome ?? '')
  const [cliente, setCliente] = useState(servico?.cliente ?? '')
  const [valor, setValor] = useState(servico ? paraCampo(servico.valor) : '')
  const [data, setData] = useState(servico?.data ?? hoje())
  const [status, setStatus] = useState<Status>(servico?.status ?? 'andamento')
  const [tentou, setTentou] = useState(false)
  const [erro, setErro] = useState('')

  const centavos = lerReais(valor)

  function salvar(e: FormEvent) {
    e.preventDefault()
    setTentou(true)
    if (!nome.trim() || centavos === null || !dataValida(data)) return
    try {
      aoSalvar(
        armazenamento.salvarServico({
          id: servico?.id,
          nome: nome.trim(),
          cliente: cliente.trim(),
          valor: centavos,
          data,
          status,
        }),
      )
    } catch (falha) {
      setErro(mensagemDe(falha))
    }
  }

  return (
    <Janela titulo={servico ? 'Editar serviço' : 'Novo serviço'} aoFechar={aoFechar}>
      <form onSubmit={salvar} noValidate className="flex flex-col gap-4">
        <Campo
          rotulo="Nome do serviço"
          placeholder="Ex.: Portão deslizante"
          ajuda="Informe um nome fácil de identificar."
          erro={tentou && !nome.trim() ? 'Informe o nome do serviço.' : undefined}
          value={nome}
          maxLength={80}
          onChange={(e) => setNome(e.target.value)}
        />
        <Campo
          rotulo="Cliente (opcional)"
          placeholder="Ex.: Marcos Almeida"
          value={cliente}
          maxLength={80}
          onChange={(e) => setCliente(e.target.value)}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Campo
            rotulo="Valor cobrado (R$)"
            placeholder="Ex.: 1.800"
            inputMode="decimal"
            erro={tentou && centavos === null ? 'Informe um valor, como 1.800 ou 45,90.' : undefined}
            value={valor}
            onChange={(e) => setValor(e.target.value)}
          />
          <Campo
            rotulo="Data"
            type="date"
            min={DATA_MINIMA}
            max={DATA_MAXIMA}
            erro={tentou && !dataValida(data) ? 'Informe uma data entre 2000 e 2099.' : undefined}
            value={data}
            onChange={(e) => setData(e.target.value)}
          />
        </div>
        <Selecao
          rotulo="Status"
          ajuda="Só serviços concluídos entram nos indicadores."
          value={status}
          onChange={(e) => setStatus(e.target.value as Status)}>
          {Object.entries(STATUS).map(([id, texto]) => (
            <option key={id} value={id}>
              {texto}
            </option>
          ))}
        </Selecao>
        {erro && <p role="alert" className="text-vermelho">{erro}</p>}
        <div className="mt-2 flex justify-end gap-3">
          <Botao variante="secundario" onClick={aoFechar}>
            Cancelar
          </Botao>
          <Botao type="submit">Salvar serviço</Botao>
        </div>
      </form>
    </Janela>
  )
}
