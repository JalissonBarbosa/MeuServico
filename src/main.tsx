import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createHashRouter, Navigate, RouterProvider } from 'react-router'
import './index.css'
import { Layout } from './layout/Layout'
import { Configuracoes } from './modulos/configuracoes/Configuracoes'
import { Inicio } from './modulos/inicio/Inicio'
import { Relatorios } from './modulos/relatorios/Relatorios'
import { DetalheServico } from './modulos/servicos/DetalheServico'
import { ListaServicos } from './modulos/servicos/ListaServicos'

// Endereços com # funcionam em qualquer hospedagem estática, sem configuração.
const rotas = createHashRouter([
  {
    element: <Layout />,
    children: [
      { path: '/', element: <Inicio /> },
      { path: '/servicos', element: <ListaServicos /> },
      { path: '/servicos/:id', element: <DetalheServico /> },
      { path: '/relatorios', element: <Relatorios /> },
      { path: '/configuracoes', element: <Configuracoes /> },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
])

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={rotas} />
  </StrictMode>,
)
