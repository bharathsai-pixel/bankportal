import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import heroImg from '../assets/hero.png'
import { useAuth } from '../context/AuthContext'
import { getPasswordStrength, validateEmail } from '../utils/bankUtils'

export default function Login() {
  const { login, loading, error } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({
    email: 'student@bankportal.edu',
    password: 'Course@123',
    role: 'Customer',
  })
  const [message, setMessage] = useState('')

  const strength = getPasswordStrength(form.password)

  async function handleSubmit(event) {
    event.preventDefault()
    setMessage('')

    if (!validateEmail(form.email)) {
      setMessage('Enter a valid email address.')
      return
    }

    if (strength === 'Weak') {
      setMessage('Use a stronger password.')
      return
    }

    const success = await login(form)
    if (success) {
      navigate(location.state?.from?.pathname || '/dashboard/overview')
    }
  }

  return (
    <main className="app-shell auth-mode light">
      <section className="auth-visual" aria-label="Banking dashboard preview">
        <img src={heroImg} alt="" />
        <div>
          <p className="eyebrow">Secure Banking Portal</p>
          <h1>Banking dashboard built with React JS</h1>
          <p>Authentication, protected routing, context state, Axios services, charts, and CI-ready tests.</p>
        </div>
      </section>
      <section className="auth-panel" aria-labelledby="login-title">
        <div className="brand-mark">BP</div>
        <p className="eyebrow">JWT session demo</p>
        <h2 id="login-title">Sign in</h2>
        <form onSubmit={handleSubmit}>
          <label>
            Email
            <input
              type="email"
              value={form.email}
              onChange={(event) => setForm({ ...form, email: event.target.value })}
              required
            />
          </label>
          <label>
            Password
            <input
              type="password"
              value={form.password}
              onChange={(event) => setForm({ ...form, password: event.target.value })}
              required
            />
          </label>
          <small>Password strength: {strength}</small>
          <label>
            Role
            <select value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value })}>
              <option>Customer</option>
              <option>Employee</option>
              <option>Admin</option>
            </select>
          </label>
          {(message || error) && <p className="form-error" role="alert">{message || error}</p>}
          <button type="submit" className="primary-action" disabled={loading}>
            {loading ? 'Signing in...' : 'Login'}
          </button>
        </form>
        <div className="auth-links">
          <Link to="/register">Create account</Link>
          <Link to="/forgot-password">Forgot password?</Link>
        </div>
      </section>
    </main>
  )
}
