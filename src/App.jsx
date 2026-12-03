import { AuthProvider } from './context/AuthContext'
import { MensagemProvider } from './context/MensagemContext'
import AppRoutes from './services/routes/AppRoutes'

// Os Providers deixam o login e as mensagens disponíveis para todas as telas
const App = () => {
  return (
    <AuthProvider>
      <MensagemProvider>
        <AppRoutes />
      </MensagemProvider>
    </AuthProvider>
  )
}

export default App
