import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.jsx'
import { AuthProvider } from './context/AuthContext'
import './i18n/index'
import { CompanyProvider } from './context/CompanyContext'
import { UserManagementProvider } from './context/UserManagementContext'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <CompanyProvider>
          <UserManagementProvider>
            <App />
          </UserManagementProvider>
        </CompanyProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
)
