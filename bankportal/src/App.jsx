import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { BankProvider } from './context/BankContext'
import ProtectedRoute from './routes/ProtectedRoute'
import ErrorBoundary from './components/ErrorBoundary'
import './App.css'

const Login = lazy(() => import('./pages/Login'))
const Register = lazy(() => import('./pages/Register'))
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'))
const Dashboard = lazy(() => import('./pages/Dashboard'))
const Overview = lazy(() => import('./pages/Overview'))
const Accounts = lazy(() => import('./pages/Accounts'))
const Transactions = lazy(() => import('./pages/Transactions'))
const Transfer = lazy(() => import('./pages/Transfer'))
const Beneficiaries = lazy(() => import('./pages/Beneficiaries'))
const Loans = lazy(() => import('./pages/Loans'))
const Analytics = lazy(() => import('./pages/Analytics'))
const Notifications = lazy(() => import('./pages/Notifications'))
const Profile = lazy(() => import('./pages/Profile'))
const Admin = lazy(() => import('./pages/Admin'))

function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <BankProvider>
          <Suspense fallback={<main className="auth-page">Loading BankPortal...</main>}>
            <Routes>
              <Route path="/" element={<Navigate to="/login" replace />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />

            <Route element={<ProtectedRoute />}>
              <Route path="/dashboard" element={<Dashboard />}>
                <Route index element={<Navigate to="overview" replace />} />
                <Route path="overview" element={<Overview />} />
                <Route path="accounts" element={<Accounts />} />
                <Route path="accounts/:accountId" element={<Accounts />} />
                <Route path="transactions" element={<Transactions />} />
                <Route path="transactions/:transactionId" element={<Transactions />} />
                <Route path="transfer" element={<Transfer />} />
                <Route path="beneficiaries" element={<Beneficiaries />} />
                <Route path="loans" element={<Loans />} />
                <Route path="analytics" element={<Analytics />} />
                <Route path="notifications" element={<Notifications />} />
                <Route path="profile" element={<Profile />} />
              </Route>
            </Route>

            <Route element={<ProtectedRoute adminOnly />}>
              <Route path="/admin" element={<Dashboard />}>
                <Route index element={<Admin />} />
              </Route>
            </Route>

            <Route path="*" element={<Navigate to="/dashboard/overview" replace />} />
            </Routes>
          </Suspense>
        </BankProvider>
      </AuthProvider>
    </ErrorBoundary>
  )
}

export default App
