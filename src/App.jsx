
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import DashboardLayout from './layouts/DashboardLayout'
import Login from './pages/Login'
import Account from './pages/Account'
import AccountForm from './pages/AccountForm'
import Contact from './pages/Contact'
import ContactForm from './pages/ContactForm'

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />

          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<DashboardLayout />}>
              <Route index element={<Navigate to="accounts" replace />} />

              <Route path="accounts" element={<Account />} />
              <Route path="accounts/create" element={<AccountForm />} />
              <Route path="accounts/:accountId/edit" element={<AccountForm />} />

              <Route path="contacts" element={<Contact />} />
              <Route path="contacts/create" element={<ContactForm />} />
              <Route path="contacts/:contactId/edit" element={<ContactForm />} />
            </Route>
          </Route>

          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
