import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getPasswordStrength, validateEmail } from '../utils/bankUtils'

export default function Register() {
  const { register, loading, error: authError } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' })
  const [error, setError] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    if (!form.name || !validateEmail(form.email) || getPasswordStrength(form.password) === 'Weak') {
      setError('Complete all fields with a valid email and strong password.')
      return
    }

    const success = await register(form)
    if (success) {
      navigate('/dashboard/overview')
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-panel compact-auth" aria-labelledby="register-title">
        <div className="brand-mark">BP</div>
        <h1 id="register-title">Create BankPortal account</h1>
        <form onSubmit={handleSubmit}>
          <label>
            Full name
            <input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required />
          </label>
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
            Phone
            <input value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} required />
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
          <small>Password strength: {getPasswordStrength(form.password)}</small>
          {(error || authError) && <p className="form-error" role="alert">{error || authError}</p>}
          <button type="submit" className="primary-action" disabled={loading}>
            Register
          </button>
        </form>
        <Link to="/login">Back to login</Link>
      </section>
    </main>
  )
}
