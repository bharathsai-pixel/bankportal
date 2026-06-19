import { useState } from 'react'
import { Link } from 'react-router-dom'
import { bankingApi } from '../services/api'
import { validateEmail } from '../utils/bankUtils'

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()

    if (!validateEmail(email)) {
      setMessage('Enter a valid email address.')
      return
    }

    const response = await bankingApi.forgotPassword(email)
    setMessage(response.data.message)
  }

  return (
    <main className="auth-page">
      <section className="auth-panel compact-auth" aria-labelledby="forgot-title">
        <div className="brand-mark">BP</div>
        <h1 id="forgot-title">Reset password</h1>
        <form onSubmit={handleSubmit}>
          <label>
            Registered email
            <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
          </label>
          {message && <p role="status">{message}</p>}
          <button type="submit" className="primary-action">Send reset link</button>
        </form>
        <Link to="/login">Back to login</Link>
      </section>
    </main>
  )
}
