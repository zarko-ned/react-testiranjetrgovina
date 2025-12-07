import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './LoginPage.css'

function LoginPage() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      const response = await fetch('/api/kupac/all')
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const kupci = await response.json()
      const kupac = kupci.find(k => k.email.toLowerCase() === email.toLowerCase())

      if (!kupac) {
        setError('Email ne postoji u sistemu. Molimo proverite email ili se registrujte.')
        return
      }

      // Save logged in user to localStorage
      localStorage.setItem('loggedInUser', JSON.stringify(kupac))
      
      // Dispatch custom event to notify other components
      window.dispatchEvent(new Event('userLogin'))
      
      // Navigate to home page
      navigate('/')
    } catch (err) {
      setError(err.message)
      console.error('Error logging in:', err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">
      <nav className="navbar">
        <h1 className="navbar-title" onClick={() => navigate('/')} style={{ cursor: 'pointer' }}>
          Prodavnica
        </h1>
        <div className="user-icon">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 12C14.7614 12 17 9.76142 17 7C17 4.23858 14.7614 2 12 2C9.23858 2 7 4.23858 7 7C7 9.76142 9.23858 12 12 12Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M20.59 22C20.59 18.13 16.74 15 12 15C7.26 15 3.41 18.13 3.41 22" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
      </nav>

      <div className="login-container">
        <div className="login-card">
          <h2>Login</h2>
          
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input
                type="email"
                id="email"
                name="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value)
                  setError(null)
                }}
                required
                placeholder="Unesite email"
              />
            </div>

            {error && (
              <div className="error-message">
                {error}
              </div>
            )}

            <button type="submit" className="submit-btn" disabled={loading}>
              {loading ? 'Prijavljivanje...' : 'Prijavi se'}
            </button>
          </form>

          <div className="register-link">
            <p>Nemate nalog? <button onClick={() => navigate('/register')} className="link-btn">Registrujte se</button></p>
          </div>

          <div className="back-link">
            <button onClick={() => navigate('/')} className="back-btn">
              ← Nazad na početnu
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default LoginPage

