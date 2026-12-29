import { Link } from 'react-router'
import { Cabecalho } from '../../componentes/Cabecalho'
import { Cartao } from '../../componentes/Cartao'

export function Relatorios() {
  return (
    <>
      <Cabecalho rotulo="Relatórios" titulo="Relatórios" />
      <Cartao className="p-5">
        <h2 className="text-secao font-semibold">Em construção</h2>
        <p className="text-secundario">
          Os relatórios por período chegam em uma próxima versão. Por enquanto, o{' '}
          <Link to="/" className="font-semibold text-grafico-faturamento underline">
            Início
          </Link>{' '}
          mostra faturamento, despesas, lucro e margem de cada mês.
        </p>
      </Cartao>
    </>
  )
}
