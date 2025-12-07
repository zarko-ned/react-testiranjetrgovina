import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import './InventarPage.css'

function InventarPage() {
  const navigate = useNavigate()
  const [inventar, setInventar] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [showUserMenu, setShowUserMenu] = useState(false)
  const [loggedInUser, setLoggedInUser] = useState(null)
  const [selectedItem, setSelectedItem] = useState(null)
  const [showAddToCartModal, setShowAddToCartModal] = useState(false)
  const [showCartModal, setShowCartModal] = useState(false)
  const [cartItems, setCartItems] = useState([])
  const userMenuRef = useRef(null)
  const cartModalRef = useRef(null)

  useEffect(() => {
    // Load logged in user from localStorage
    const loadUser = () => {
      const user = localStorage.getItem('loggedInUser')
      if (user) {
        setLoggedInUser(JSON.parse(user))
      } else {
        setLoggedInUser(null)
      }
    }

    loadUser()

    // Listen for storage changes (when user logs in/out)
    window.addEventListener('storage', loadUser)
    window.addEventListener('userLogin', loadUser)

    return () => {
      window.removeEventListener('storage', loadUser)
      window.removeEventListener('userLogin', loadUser)
    }
  }, [])

  useEffect(() => {
    fetchInventar()
  }, [])

  useEffect(() => {
    // Load cart from localStorage
    if (loggedInUser) {
      const cart = localStorage.getItem(`cart_${loggedInUser.id}`)
      if (cart) {
        setCartItems(JSON.parse(cart))
      } else {
        setCartItems([])
      }
    } else {
      setCartItems([])
    }
  }, [loggedInUser])

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setShowUserMenu(false)
      }
    }

    if (showUserMenu) {
      document.addEventListener('mousedown', handleClickOutside)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [showUserMenu])

  const fetchInventar = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await fetch('/api/inventar/all')
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      
      const data = await response.json()
      setInventar(data)
    } catch (err) {
      setError(err.message)
      console.error('Error fetching inventar:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('loggedInUser')
    setLoggedInUser(null)
    setShowUserMenu(false)
    setCartItems([])
    // Dispatch event to notify other components
    window.dispatchEvent(new Event('userLogout'))
  }

  const handleAddToCartClick = (item) => {
    if (!loggedInUser) {
      alert('Morate biti ulogovani da biste dodali proizvod u korpu.')
      return
    }
    setSelectedItem(item)
    setShowAddToCartModal(true)
  }

  const handleAddToCart = (quantity) => {
    if (!loggedInUser || !selectedItem) return

    const cartKey = `cart_${loggedInUser.id}`
    const existingCart = localStorage.getItem(cartKey)
    const cart = existingCart ? JSON.parse(existingCart) : []

    const existingItemIndex = cart.findIndex(item => item.naziv === selectedItem.naziv)
    
    if (existingItemIndex >= 0) {
      cart[existingItemIndex].kolicina += quantity
    } else {
      cart.push({
        ...selectedItem,
        kolicina: quantity
      })
    }

    localStorage.setItem(cartKey, JSON.stringify(cart))
    setCartItems(cart)
    setShowAddToCartModal(false)
    setSelectedItem(null)
  }

  const handleRemoveFromCart = (itemName) => {
    if (!loggedInUser) return

    const cartKey = `cart_${loggedInUser.id}`
    const cart = cartItems.filter(item => item.naziv !== itemName)
    localStorage.setItem(cartKey, JSON.stringify(cart))
    setCartItems(cart)
  }

  const handleUpdateQuantity = (itemName, newQuantity) => {
    if (!loggedInUser || newQuantity < 1) return

    const cartKey = `cart_${loggedInUser.id}`
    const cart = cartItems.map(item => 
      item.naziv === itemName ? { ...item, kolicina: newQuantity } : item
    )
    localStorage.setItem(cartKey, JSON.stringify(cart))
    setCartItems(cart)
  }

  const handlePurchase = async () => {
    if (!loggedInUser || cartItems.length === 0) return

    try {
      // Call API for each item in cart
      const promises = cartItems.map(async (item) => {
        const response = await fetch(
          `/api/inventar/umanji?naziv=${encodeURIComponent(item.naziv)}&umanjenje=${item.kolicina}`,
          {
            method: 'PUT',
          }
        )

        if (!response.ok) {
          throw new Error(`Failed to update inventory for ${item.naziv}`)
        }

        const result = await response.json()
        return { item: item.naziv, success: result }
      })

      await Promise.all(promises)

      // Clear cart after successful purchase
      const cartKey = `cart_${loggedInUser.id}`
      localStorage.removeItem(cartKey)
      setCartItems([])
      setShowCartModal(false)

      // Refresh inventory
      fetchInventar()

      alert('Uspešno ste kupili proizvode!')
    } catch (error) {
      console.error('Error purchasing items:', error)
      alert(`Greška pri kupovini: ${error.message}`)
    }
  }

  return (
    <div className="inventar-page">
      <nav className="navbar">
        <h1 className="navbar-title">Prodavnica</h1>
        <div className="navbar-right">
          {loggedInUser && (
            <div className="cart-icon-container" onClick={() => setShowCartModal(true)}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M3 3H5L5.4 5M7 13H17L21 5H5.4M7 13L5.4 5M7 13L4.7 15.3C4.3 15.7 4.6 16.5 5.1 16.5H17M17 13V17C17 18.1 17.9 19 19 19C20.1 19 21 18.1 21 17V13M9 19.5C9.8 19.5 10.5 20.2 10.5 21C10.5 21.8 9.8 22.5 9 22.5C8.2 22.5 7.5 21.8 7.5 21C7.5 20.2 8.2 19.5 9 19.5ZM20 19.5C20.8 19.5 21.5 20.2 21.5 21C21.5 21.8 20.8 22.5 20 22.5C19.2 22.5 18.5 21.8 18.5 21C18.5 20.2 19.2 19.5 20 19.5Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              {cartItems.length > 0 && (
                <span className="cart-badge">{cartItems.reduce((sum, item) => sum + item.kolicina, 0)}</span>
              )}
            </div>
          )}
          <div className="user-menu-container" ref={userMenuRef}>
          <div className="user-info" onClick={() => setShowUserMenu(!showUserMenu)}>
            {loggedInUser ? (
              <div className="user-name">
                {loggedInUser.ime} {loggedInUser.prezime}
              </div>
            ) : null}
            <div className="user-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 12C14.7614 12 17 9.76142 17 7C17 4.23858 14.7614 2 12 2C9.23858 2 7 4.23858 7 7C7 9.76142 9.23858 12 12 12Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M20.59 22C20.59 18.13 16.74 15 12 15C7.26 15 3.41 18.13 3.41 22" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
          </div>
          {showUserMenu && (
            <div className="user-dropdown">
              {loggedInUser ? (
                <button className="dropdown-item" onClick={handleLogout}>
                  Odjavi se
                </button>
              ) : (
                <>
                  <button className="dropdown-item" onClick={() => {
                    setShowUserMenu(false)
                    navigate('/login')
                  }}>
                    Login
                  </button>
                  <button className="dropdown-item" onClick={() => {
                    setShowUserMenu(false)
                    navigate('/register')
                  }}>
                    Register
                  </button>
                </>
              )}
            </div>
          )}
        </div>
        </div>
      </nav>

      {loading && (
        <div className="loading">Učitavanje podataka...</div>
      )}

      {error && (
        <div className="error">
          Greška pri učitavanju: {error}
        </div>
      )}

      {!loading && !error && (
        <div className="inventar-container">
          {inventar.length === 0 ? (
            <div className="empty-state">Nema podataka u inventaru</div>
          ) : (
            <div className="inventar-grid">
              {inventar.map((item, index) => (
                <div key={index} className="inventar-card">
                  <h3 className="item-naziv">{item.naziv}</h3>
                  <div className="item-details">
                    <div className="detail-row">
                      <span className="label">Kategorija:</span>
                      <span className="value">{item.kategorija}</span>
                    </div>
                    <div className="detail-row">
                      <span className="label">Cena:</span>
                      <span className="value">{item.cena.toFixed(2)} RSD</span>
                    </div>
                    <div className="detail-row">
                      <span className="label">Stanje:</span>
                      <span className={`value ${item.stanje < 50 ? 'low-stock' : ''}`}>
                        {item.stanje}
                      </span>
                    </div>
                  </div>
                  <button 
                    className="cart-icon-btn"
                    onClick={() => handleAddToCartClick(item)}
                    title="Dodaj u korpu"
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M3 3H5L5.4 5M7 13H17L21 5H5.4M7 13L5.4 5M7 13L4.7 15.3C4.3 15.7 4.6 16.5 5.1 16.5H17M17 13V17C17 18.1 17.9 19 19 19C20.1 19 21 18.1 21 17V13M9 19.5C9.8 19.5 10.5 20.2 10.5 21C10.5 21.8 9.8 22.5 9 22.5C8.2 22.5 7.5 21.8 7.5 21C7.5 20.2 8.2 19.5 9 19.5ZM20 19.5C20.8 19.5 21.5 20.2 21.5 21C21.5 21.8 20.8 22.5 20 22.5C19.2 22.5 18.5 21.8 18.5 21C18.5 20.2 19.2 19.5 20 19.5Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Add to Cart Modal */}
      {showAddToCartModal && selectedItem && (
        <AddToCartModal
          item={selectedItem}
          onClose={() => {
            setShowAddToCartModal(false)
            setSelectedItem(null)
          }}
          onAdd={handleAddToCart}
        />
      )}

      {/* Cart Modal */}
      {showCartModal && (
        <CartModal
          cartItems={cartItems}
          onClose={() => setShowCartModal(false)}
          onRemove={handleRemoveFromCart}
          onUpdateQuantity={handleUpdateQuantity}
          onPurchase={handlePurchase}
        />
      )}
    </div>
  )
}

// Add to Cart Modal Component
function AddToCartModal({ item, onClose, onAdd }) {
  const [quantity, setQuantity] = useState(1)
  const modalRef = useRef(null)

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (modalRef.current && !modalRef.current.contains(event.target)) {
        onClose()
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [onClose])

  const handleSubmit = (e) => {
    e.preventDefault()
    if (quantity > 0 && quantity <= item.stanje) {
      onAdd(quantity)
    }
  }

  return (
    <div className="modal-overlay">
      <div className="modal-content" ref={modalRef}>
        <button className="modal-close" onClick={onClose}>×</button>
        <h2>Dodaj u korpu</h2>
        <div className="modal-item-info">
          <h3>{item.naziv}</h3>
          <div className="modal-details">
            <p><strong>Kategorija:</strong> {item.kategorija}</p>
            <p><strong>Cena:</strong> {item.cena.toFixed(2)} RSD</p>
            <p><strong>Dostupno:</strong> {item.stanje} kom</p>
          </div>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="quantity">Količina:</label>
            <input
              type="number"
              id="quantity"
              min="1"
              max={item.stanje}
              value={quantity}
              onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
              required
            />
          </div>
          <button type="submit" className="submit-btn">
            Dodaj u korpu
          </button>
        </form>
      </div>
    </div>
  )
}

// Cart Modal Component
function CartModal({ cartItems, onClose, onRemove, onUpdateQuantity, onPurchase }) {
  const modalRef = useRef(null)
  const [isPurchasing, setIsPurchasing] = useState(false)

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (modalRef.current && !modalRef.current.contains(event.target)) {
        onClose()
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [onClose])

  const total = cartItems.reduce((sum, item) => sum + (item.cena * item.kolicina), 0)

  const handlePurchaseClick = async () => {
    setIsPurchasing(true)
    try {
      await onPurchase()
    } finally {
      setIsPurchasing(false)
    }
  }

  return (
    <div className="modal-overlay">
      <div className="modal-content cart-modal" ref={modalRef}>
        <button className="modal-close" onClick={onClose}>×</button>
        <h2>Korpa</h2>
        {cartItems.length === 0 ? (
          <div className="empty-cart">Korpa je prazna</div>
        ) : (
          <>
            <div className="cart-items">
              {cartItems.map((item, index) => (
                <div key={index} className="cart-item">
                  <div className="cart-item-info">
                    <h4>{item.naziv}</h4>
                    <p className="cart-item-category">{item.kategorija}</p>
                    <p className="cart-item-price">{item.cena.toFixed(2)} RSD</p>
                  </div>
                  <div className="cart-item-controls">
                    <div className="quantity-controls">
                      <button 
                        onClick={() => onUpdateQuantity(item.naziv, item.kolicina - 1)}
                        className="quantity-btn"
                      >
                        -
                      </button>
                      <span className="quantity-value">{item.kolicina}</span>
                      <button 
                        onClick={() => onUpdateQuantity(item.naziv, item.kolicina + 1)}
                        className="quantity-btn"
                        disabled={item.kolicina >= item.stanje}
                      >
                        +
                      </button>
                    </div>
                    <p className="cart-item-total">{(item.cena * item.kolicina).toFixed(2)} RSD</p>
                    <button 
                      onClick={() => onRemove(item.naziv)}
                      className="remove-btn"
                    >
                      Obriši
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <div className="cart-total">
              <strong>Ukupno: {total.toFixed(2)} RSD</strong>
            </div>
            <button 
              onClick={handlePurchaseClick}
              className="purchase-btn"
              disabled={isPurchasing}
            >
              {isPurchasing ? 'Kupovina...' : 'Kupi'}
            </button>
          </>
        )}
      </div>
    </div>
  )
}

export default InventarPage

