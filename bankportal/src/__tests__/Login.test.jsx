import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import Login from '../pages/Login'
import { AuthProvider } from '../context/AuthContext'

test('logs in a user from the login form', async () => {
  const user = userEvent.setup()

  render(
    <MemoryRouter>
      <AuthProvider>
        <Login />
      </AuthProvider>
    </MemoryRouter>,
  )

  await user.click(screen.getByRole('button', { name: /login/i }))

  await waitFor(() => {
    expect(localStorage.getItem('bankportal-session')).toContain('student@bankportal.edu')
  })
})
