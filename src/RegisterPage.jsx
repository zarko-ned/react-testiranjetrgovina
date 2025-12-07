import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './RegisterPage.css'

function RegisterPage() {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    ime: '',
    prezime: '',
    email: ''
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
    setError(null)
    setSuccess(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setSuccess(null)

    try {
      const response = await fetch('/api/kupac/registracija', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
      })

      if (!response.ok) {
        const errorData = await response.text()
        throw new Error(errorData || `HTTP error! status: ${response.status}`)
      }

      const responseData = await response.json()
      // Handle both cases: if response is just a number/string ID, or an object with id property
      const id = typeof responseData === 'object' && responseData !== null ? responseData.id : responseData
      setSuccess(`Uspešno ste se registrovali! Vaš ID je: ${id}`)
      
      // Reset form
      setFormData({
        ime: '',
        prezime: '',
        email: ''
      })

      // Optionally navigate after a delay
      // setTimeout(() => navigate('/'), 2000)
    } catch (err) {
      setError(err.message)
      console.error('Error registering:', err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="register-page">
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

      <div className="register-container">
        <div className="register-card">
          <h2>Registracija</h2>
          
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="ime">Ime</label>
              <input
                type="text"
                id="ime"
                name="ime"
                value={formData.ime}
                onChange={handleChange}
                required
                placeholder="Unesite ime"
              />
            </div>

            <div className="form-group">
              <label htmlFor="prezime">Prezime</label>
              <input
                type="text"
                id="prezime"
                name="prezime"
                value={formData.prezime}
                onChange={handleChange}
                required
                placeholder="Unesite prezime"
              />
            </div>

            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                placeholder="Unesite email"
              />
            </div>

            {error && (
              <div className="error-message">
                {error}
              </div>
            )}

            {success && (
              <div className="success-message">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ marginRight: '8px', flexShrink: 0 }}>
                  <path d="M20 6L9 17L4 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                <span>{success}</span>
              </div>
            )}

            <button type="submit" className="submit-btn" disabled={loading}>
              {loading ? 'Registracija...' : 'Registruj se'}
            </button>
          </form>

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

export default RegisterPage

