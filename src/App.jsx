import { BrowserRouter, Routes, Route } from 'react-router-dom'
import InventarPage from './InventarPage'
import RegisterPage from './RegisterPage'
import LoginPage from './LoginPage'
import './App.css'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<InventarPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/login" element={<LoginPage />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
