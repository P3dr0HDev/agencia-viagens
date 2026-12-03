import { Route, Routes } from 'react-router-dom'
import Layout from '../../components/Layout'
import RotaPrivada from '../../components/RotaPrivada'
import Login from '../../pages/Login'
import Dashboard from '../../pages/Dashboard'
import Clientes from '../../pages/Clientes'
import ClienteForm from '../../pages/ClienteForm'
import Destinos from '../../pages/Destinos'
import DestinoForm from '../../pages/DestinoForm'
import Pacotes from '../../pages/Pacotes'
import PacoteForm from '../../pages/PacoteForm'
import PacoteDetalhe from '../../pages/PacoteDetalhe'
import NaoEncontrado from '../../pages/NaoEncontrado'

// Todas as rotas do sistema
const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      {/* Tudo daqui para baixo exige login (simulado). */}
      <Route element={<RotaPrivada />}>
        <Route element={<Layout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/clientes" element={<Clientes />} />
          <Route path="/clientes/novo" element={<ClienteForm />} />
          <Route path="/clientes/:id/editar" element={<ClienteForm />} />
          <Route path="/destinos" element={<Destinos />} />
          <Route path="/destinos/novo" element={<DestinoForm />} />
          <Route path="/destinos/:id/editar" element={<DestinoForm />} />
          <Route path="/pacotes" element={<Pacotes />} />
          <Route path="/pacotes/novo" element={<PacoteForm />} />
          <Route path="/pacotes/:id" element={<PacoteDetalhe />} />
          <Route path="/pacotes/:id/editar" element={<PacoteForm />} />
          <Route path="*" element={<NaoEncontrado />} />
        </Route>
      </Route>
    </Routes>
  )
}

export default AppRoutes
