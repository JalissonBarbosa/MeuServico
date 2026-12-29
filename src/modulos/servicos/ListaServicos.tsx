import { Plus } from 'lucide-react'
import { useState } from 'react'
import { Botao } from '../../componentes/Botao'
import { Cabecalho } from '../../componentes/Cabecalho'
import { Campo, Selecao } from '../../componentes/Campo'
import { Cartao } from '../../componentes/Cartao'
import { TabelaServicos } from '../../componentes/TabelaServicos'
import { useDados } from '../../dados/useDados'
import { ordenarRecentes } from '../../dominio/periodo'
import { STATUS } from '../../dominio/tipos'
import { useFormularios } from '../../layout/formularios'

/** "Portão" e "portao" devem encontrar o mesmo serviço. */
const simplificar = (texto: string) =>
  texto.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()

export function ListaServicos() {
  const { servicos, despesas } = useDados()
  const { abrirServico } = useFormularios()
  const [busca, setBusca] = useState('')
  const [status, setStatus] = useState('')

  const termo = simplificar(busca.trim())
  const encontrados = ordenarRecentes(servicos).filter(
    (s) => (!status || s.status === status) && simplificar(`${s.nome} ${s.cliente}`).includes(termo),
  )

  return (
    <>
      <Cabecalho
        rotulo="Serviços"
        titulo="Serviços"
        descricao="Todos os trabalhos cadastrados, do mais recente ao mais antigo."
        acoes={
          <Botao onClick={() => abrirServico()}>
            <Plus size={16} aria-hidden /> Novo serviço
          </Botao>
        }
      />
      <Cartao className="p-4 sm:p-5">
        <div className="mb-4 grid gap-4 sm:grid-cols-[minmax(0,1fr)_200px]">
          <Campo
            rotulo="Pesquisar"
            type="search"
            placeholder="Nome do serviço ou cliente"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />
          <Selecao rotulo="Status" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">Todos</option>
            {Object.entries(STATUS).map(([id, nome]) => (
              <option key={id} value={id}>
                {nome}
              </option>
            ))}
          </Selecao>
        </div>
        {encontrados.length > 0 ? (
          <TabelaServicos servicos={encontrados} despesas={despesas} />
        ) : (
          <p className="py-8 text-center text-secundario">
            {servicos.length === 0
              ? 'Nenhum serviço cadastrado ainda.'
              : 'Nenhum serviço encontrado com esses filtros.'}
          </p>
        )}
      </Cartao>
    </>
  )
}
