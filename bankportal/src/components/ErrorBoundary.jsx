import { Component } from 'react'

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="auth-page">
          <section className="panel">
            <div className="section-heading">
              <h1>BankPortal recovered from an error</h1>
              <span>Runtime safety</span>
            </div>
            <p style={{ color: 'var(--muted)' }}>
              Clear saved demo data and reload the application.
            </p>
            <button
              type="button"
              className="primary-action"
              onClick={() => {
                localStorage.clear()
                window.location.href = '/login'
              }}
            >
              Reset demo data
            </button>
          </section>
        </main>
      )
    }

    return this.props.children
  }
}
