import { Navigate, Route, Routes } from 'react-router-dom'
import ProtectedRoute from './components/ProtectedRoute'
import AdminDashboard from './Pages/AdminDashboard'
import AdminLoginPage from './Pages/AdminLoginPage'
import ForgotPasswordPage from './Pages/ForgotPasswordPage'
import ItemDetails from './Pages/ItemDetails'
import LandingPage from './Pages/LandingPage'
import LoginPage from './Pages/LoginPage'
import ResetPasswordPage from './Pages/ResetPasswordPage'
import SignupPage from './Pages/SignupPage'
import UserDashboard from './Pages/UserDashboard'
import VerifyOtpPage from './Pages/VerifyOtpPage'

function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route path="/admin-login" element={<AdminLoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route path="/verify" element={<VerifyOtpPage />} />
      <Route
        path="/dashboard"
        element={(
          <ProtectedRoute>
            <UserDashboard />
          </ProtectedRoute>
        )}
      />
      <Route
        path="/items/:id"
        element={(
          <ProtectedRoute>
            <ItemDetails />
          </ProtectedRoute>
        )}
      />
      <Route
        path="/admin"
        element={(
          <ProtectedRoute adminOnly>
            <AdminDashboard />
          </ProtectedRoute>
        )}
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
