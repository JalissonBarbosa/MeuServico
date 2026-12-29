import { BriefcaseBusiness, ChartColumn, House, Menu, Settings, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router'
import type { Despesa, Servico } from '../dominio/tipos'
import { FormDespesa } from '../modulos/despesas/FormDespesa'
import { FormServico } from '../modulos/servicos/FormServico'
import type { Formularios } from './formularios'

const ITENS = [
  { para: '/', nome: 'Início', Icone: House },
  { para: '/servicos', nome: 'Serviços', Icone: BriefcaseBusiness },
  { para: '/relatorios', nome: 'Relatórios', Icone: ChartColumn },
  { para: '/configuracoes', nome: 'Configurações', Icone: Settings },
]

function Marca() {
  return (
    <div className="flex items-center gap-2.5">
      <img src="./icone.svg" alt="" className="size-10" />
      <div>
        <p className="text-[18px] leading-6 font-bold text-white">Meu Serviço</p>
        <p className="text-[10px] leading-4 font-medium tracking-[0.1em] text-[#a9b6c8] uppercase">
          Gestão financeira
        </p>
      </div>
    </div>
  )
}

function Navegacao({ aoNavegar }: { aoNavegar?: () => void }) {
  return (
    <>
      <p className="rotulo mb-1 text-[#a9b6c8]">Menu principal</p>
      <nav aria-label="Menu principal" className="flex flex-col gap-1">
        {ITENS.map(({ para, nome, Icone }) => (
          <NavLink
            key={para}
            to={para}
            onClick={aoNavegar}
            className={({ isActive }) =>
              `group flex h-11 items-center gap-3 rounded-controle px-3 font-medium transition-colors ${
                isActive ? 'bg-marinho-claro font-semibold text-white' : 'text-[#d3dbe6] hover:bg-white/5'
              }`
            }>
            <Icone size={17} aria-hidden className="group-aria-[current=page]:text-ouro" />
            {nome}
          </NavLink>
        ))}
      </nav>
      <div className="mt-auto flex items-center gap-3 border-t border-marinho-claro pt-4">
        <span className="grid size-9 place-items-center rounded-controle bg-marinho-claro text-ouro">
          <BriefcaseBusiness size={16} aria-hidden />
        </span>
        <div>
          <p className="font-semibold text-white">Meu espaço</p>
          <p className="text-apoio text-[#a9b6c8]">Uso individual</p>
        </div>
      </div>
    </>
  )
}

function MenuCelular({ aoFechar }: { aoFechar: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const menu = ref.current!
    menu.showModal()
    return () => menu.close()
  }, [])
  return (
    <dialog
      ref={ref}
      aria-label="Menu"
      onCancel={(e) => {
        e.preventDefault()
        aoFechar()
      }}
      onClick={(e) => e.target === ref.current && aoFechar()}
      className="m-0 h-dvh max-h-none w-72 max-w-[85vw] bg-marinho p-0">
      <div className="flex h-full flex-col p-5">
        <div className="mb-8 flex items-center justify-between">
          <Marca />
          <button
            type="button"
            aria-label="Fechar menu"
            onClick={aoFechar}
            className="-mr-2 grid size-11 place-items-center rounded-controle text-white">
            <X size={20} />
          </button>
        </div>
        <Navegacao aoNavegar={aoFechar} />
      </div>
    </dialog>
  )
}

type Aberto =
  | { tipo: 'servico'; servico?: Servico }
  | { tipo: 'despesa'; inicial?: Despesa | { servicoId: string } }
  | null

export function Layout() {
  const { pathname } = useLocation()
  const navegar = useNavigate()
  const [menuAberto, setMenuAberto] = useState(false)
  const [aviso, setAviso] = useState<{ texto: string } | null>(null)
  const [aberto, setAberto] = useState<Aberto>(null)

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  useEffect(() => {
    if (!aviso) return
    const relogio = setTimeout(() => setAviso(null), 4000)
    return () => clearTimeout(relogio)
  }, [aviso])

  const avisar = (texto: string) => setAviso({ texto })
  const formularios: Formularios = {
    avisar,
    abrirServico: (servico) => setAberto({ tipo: 'servico', servico }),
    abrirDespesa: (inicial) => setAberto({ tipo: 'despesa', inicial }),
  }
  const fechar = () => setAberto(null)

  return (
    <div className="min-h-dvh lg:pl-58">
      <aside className="fixed inset-y-0 left-0 hidden w-58 flex-col overflow-y-auto bg-marinho p-5 lg:flex">
        <div className="mb-11 pt-2">
          <Marca />
        </div>
        <Navegacao />
      </aside>

      <div className="sticky top-0 z-10 flex items-center justify-between bg-marinho px-4 py-2.5 lg:hidden">
        <Marca />
        <button
          type="button"
          aria-label="Abrir menu"
          onClick={() => setMenuAberto(true)}
          className="-mr-2 grid size-11 place-items-center rounded-controle text-white">
          <Menu size={22} />
        </button>
      </div>
      {menuAberto && <MenuCelular aoFechar={() => setMenuAberto(false)} />}

      <main className="mx-auto flex max-w-[1240px] flex-col gap-5 px-4 py-6 lg:p-8">
        <Outlet context={formularios} />
      </main>

      <div role="status" className="pointer-events-none fixed inset-x-4 bottom-5 z-20 flex justify-center">
        {aviso && (
          <p className="rounded-controle bg-marinho px-4 py-3 font-medium text-white shadow-lg">
            {aviso.texto}
          </p>
        )}
      </div>

      {aberto?.tipo === 'servico' && (
        <FormServico
          servico={aberto.servico}
          aoFechar={fechar}
          aoSalvar={(id) => {
            fechar()
            avisar('Serviço salvo.')
            navegar(`/servicos/${id}`)
          }}
        />
      )}
      {aberto?.tipo === 'despesa' && (
        <FormDespesa
          inicial={aberto.inicial}
          aoFechar={fechar}
          aoSalvar={() => {
            fechar()
            avisar('Despesa salva.')
          }}
          aoCriarServico={() => setAberto({ tipo: 'servico' })}
        />
      )}
    </div>
  )
}
