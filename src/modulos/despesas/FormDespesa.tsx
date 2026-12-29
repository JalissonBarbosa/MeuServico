import { useState, type FormEvent } from 'react'
import { Botao } from '../../componentes/Botao'
import { Campo, Selecao } from '../../componentes/Campo'
import { Janela } from '../../componentes/Janela'
import { armazenamento } from '../../dados/armazenamento'
import { mensagemDe } from '../../dados/erros'
import { useDados } from '../../dados/useDados'
import { lerReais, paraCampo } from '../../dominio/financeiro'
import { DATA_MAXIMA, DATA_MINIMA, dataValida, formatarData, hoje, ordenarRecentes } from '../../dominio/periodo'
import { CATEGORIAS, type Despesa } from '../../dominio/tipos'

interface Props {
  inicial?: Despesa | { servicoId: string }
  aoFechar: () => void
  aoSalvar: () => void
  aoCriarServico: () => void
}

export function FormDespesa({ inicial, aoFechar, aoSalvar, aoCriarServico }: Props) {
  const existente = inicial && 'id' in inicial ? inicial : undefined
  const servicos = ordenarRecentes(useDados().servicos)
  const [servicoId, setServicoId] = useState(inicial?.servicoId ?? '')
  const [categoria, setCategoria] = useState(existente?.categoria ?? 'materiais')
  const [valor, setValor] = useState(existente ? paraCampo(existente.valor) : '')
  const [data, setData] = useState(existente?.data ?? hoje())
  const [descricao, setDescricao] = useState(existente?.descricao ?? '')
  const [tentou, setTentou] = useState(false)
  const [erro, setErro] = useState('')

  if (servicos.length === 0) {
    return (
      <Janela titulo="Registrar despesa" aoFechar={aoFechar}>
        <p className="text-secundario">
          Toda despesa pertence a um serviço. Cadastre o primeiro serviço para começar.
        </p>
        <div className="mt-6 flex justify-end">
          <Botao onClick={aoCriarServico}>Cadastrar serviço</Botao>
        </div>
      </Janela>
    )
  }

  const centavos = lerReais(valor)

  function salvar(e: FormEvent) {
    e.preventDefault()
    setTentou(true)
    if (!servicoId || !centavos || !dataValida(data)) return
    try {
      armazenamento.salvarDespesa({
        id: existente?.id,
        servicoId,
        categoria,
        valor: centavos,
        data,
        descricao: descricao.trim(),
      })
      aoSalvar()
    } catch (falha) {
      setErro(mensagemDe(falha))
    }
  }

  return (
    <Janela titulo={existente ? 'Editar despesa' : 'Registrar despesa'} aoFechar={aoFechar}>
      <form onSubmit={salvar} noValidate className="flex flex-col gap-4">
        <Selecao
          rotulo="Serviço"
          erro={tentou && !servicoId ? 'Escolha o serviço desta despesa.' : undefined}
          value={servicoId}
          onChange={(e) => setServicoId(e.target.value)}>
          <option value="">Escolha o serviço</option>
          {servicos.map((s) => (
            <option key={s.id} value={s.id}>
              {s.nome} · {formatarData(s.data)}
            </option>
          ))}
        </Selecao>
        <Selecao rotulo="Categoria" value={categoria} onChange={(e) => setCategoria(e.target.value)}>
          {Object.entries(CATEGORIAS).map(([id, nome]) => (
            <option key={id} value={id}>
              {nome}
            </option>
          ))}
        </Selecao>
        <div className="grid gap-4 sm:grid-cols-2">
          <Campo
            rotulo="Valor (R$)"
            placeholder="Ex.: 45,90"
            inputMode="decimal"
            erro={tentou && !centavos ? 'Informe um valor maior que zero, como 45,90.' : undefined}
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
        <Campo
          rotulo="Descrição (opcional)"
          placeholder="Ex.: 3 barras de metalon 20x20"
          value={descricao}
          maxLength={120}
          onChange={(e) => setDescricao(e.target.value)}
        />
        {erro && <p role="alert" className="text-vermelho">{erro}</p>}
        <div className="mt-2 flex justify-end gap-3">
          <Botao variante="secundario" onClick={aoFechar}>
            Cancelar
          </Botao>
          <Botao type="submit">Salvar despesa</Botao>
        </div>
      </form>
    </Janela>
  )
}
