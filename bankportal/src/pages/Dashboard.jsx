import { Suspense, useCallback, useEffect, useState } from 'react'
import { Outlet } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Sidebar from '../components/Sidebar'

export default function Dashboard() {
  const [theme, setTheme] = useState(() => localStorage.getItem('bankportal-theme') || 'light')
  const [navOpen, setNavOpen] = useState(false)

  useEffect(() => {
    localStorage.setItem('bankportal-theme', theme)
  }, [theme])

  const toggleTheme = useCallback(() => {
    setTheme((currentTheme) => (currentTheme === 'light' ? 'dark' : 'light'))
  }, [])

  return (
    <main className={`app-shell ${theme}`}>
      <Sidebar open={navOpen} onClose={() => setNavOpen(false)} />
      <section className="workspace">
        <Navbar
          theme={theme}
          onThemeToggle={toggleTheme}
          onMenuToggle={() => setNavOpen((current) => !current)}
        />
        <Suspense fallback={<section className="panel">Loading module...</section>}>
          <Outlet />
        </Suspense>
      </section>
    </main>
  )
}
