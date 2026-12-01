import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from '../../components/Layout'
import RotaPrivada from '../../components/RotaPrivada'
import Login from '../../pages/Login'
import Dashboard from '../../pages/Dashboard'
import EmConstrucao from '../../pages/EmConstrucao'
import Clientes from '../../pages/Clientes'
import ClienteForm from '../../pages/ClienteForm'
import Destinos from '../../pages/Destinos'
import DestinoForm from '../../pages/DestinoForm'
import NaoEncontrado from '../../pages/NaoEncontrado'

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      {/* Tudo daqui para baixo exige login (simulado). */}
      <Route element={<RotaPrivada />}>
        <Route element={<Layout />}>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/clientes" element={<Clientes />} />
          <Route path="/clientes/novo" element={<ClienteForm />} />
          <Route path="/clientes/:id/editar" element={<ClienteForm />} />
          <Route path="/destinos" element={<Destinos />} />
          <Route path="/destinos/novo" element={<DestinoForm />} />
          <Route path="/destinos/:id/editar" element={<DestinoForm />} />
          <Route path="/pacotes/*" element={<EmConstrucao titulo="Pacotes" />} />
          <Route path="*" element={<NaoEncontrado />} />
        </Route>
      </Route>
    </Routes>
  )
}
