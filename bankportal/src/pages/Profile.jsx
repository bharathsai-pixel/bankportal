import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useBank } from '../context/BankContext'
import { formatCurrency } from '../utils/bankUtils'

export default function Profile() {
  const { user, updateUser } = useAuth()
  const { accounts } = useBank()
  
  const activeAccount = accounts[0] || null

  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    photo: user?.photo || '',
    password: '',
  })
  const [message, setMessage] = useState('')

  const handlePhotoChange = (event) => {
    const file = event.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setForm(f => ({ ...f, photo: reader.result }))
      }
      reader.readAsDataURL(file)
    }
  }

  function handleSubmit(event) {
    event.preventDefault()
    
    const updates = { 
      name: form.name, 
      email: form.email, 
      phone: form.phone, 
      photo: form.photo 
    }
    
    if (form.password.trim()) {
      updates.password = form.password
    }

    updateUser(updates)
    setMessage('Profile updated successfully.')
    setForm(f => ({ ...f, password: '' })) // Clear password input
  }

  return (
    <div className="split-layout">
      <section className="panel">
        <div className="section-heading">
          <h2>User Profile</h2>
          <span>View and edit contact information</span>
        </div>
        <form className="form-grid" onSubmit={handleSubmit}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '10px' }}>
            <div
              style={{
                width: '64px',
                height: '64px',
                borderRadius: '50%',
                overflow: 'hidden',
                background: 'var(--brand)',
                display: 'grid',
                placeItems: 'center',
                color: '#fff',
                fontWeight: 'bold',
                fontSize: '24px',
                border: '2px solid var(--line)'
              }}
            >
              {form.photo ? (
                <img src={form.photo} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                user?.name?.slice(0, 1).toUpperCase()
              )}
            </div>
            <label style={{ flex: '1' }}>
              Upload Profile Photo
              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoChange}
                style={{ fontSize: '12px', padding: '4px 0' }}
              />
            </label>
          </div>
          <label>
            Full name
            <input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required />
          </label>
          <label>
            Email
            <input type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required />
          </label>
          <label>
            Phone
            <input value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} required />
          </label>
          <label>
            Change password (leave empty to keep current)
            <input type="password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} />
          </label>
          {message && <p role="status" style={{ color: 'var(--success)', fontWeight: 'bold' }}>{message}</p>}
          <button type="submit" className="primary-action">Update profile</button>
        </form>
      </section>
      
      <section className="panel" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div className="section-heading">
          <h2>UPI QR & Accounts</h2>
          <span>Your personal payment details</span>
        </div>
        
        {activeAccount ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ padding: '16px', border: '1px solid var(--line)', borderRadius: '8px', background: 'var(--surface-strong)' }}>
              <p style={{ margin: '0 0 6px 0', fontSize: '13px', color: 'var(--muted)' }}>Primary Account Number</p>
              <strong style={{ fontSize: '18px' }}>{activeAccount.accountNumber}</strong>
              <p style={{ margin: '8px 0 6px 0', fontSize: '13px', color: 'var(--muted)' }}>Current Balance</p>
              <strong style={{ fontSize: '20px', color: 'var(--success)' }}>{formatCurrency(activeAccount.balance)}</strong>
              <p style={{ margin: '8px 0 6px 0', fontSize: '13px', color: 'var(--muted)' }}>UPI ID</p>
              <strong style={{ fontSize: '16px', color: 'var(--brand)' }}>{activeAccount.upiId}</strong>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '16px', border: '1px solid var(--line)', borderRadius: '8px', background: '#ffffff' }}>
              <div className="qr-placeholder" aria-label="Demo payment QR code">
                <span>BP</span>
              </div>
              <span style={{ fontSize: '12px', color: 'var(--muted)', marginTop: '10px' }}>Scan this QR code to receive money instantly</span>
            </div>
          </div>
        ) : (
          <p style={{ color: 'var(--muted)' }}>No bank accounts linked to your profile.</p>
        )}
      </section>
    </div>
  )
}
