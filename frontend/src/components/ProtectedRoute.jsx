// ProtectedRoute - Route Guard (frontend level)
// Kaam: sirf login wale user ko protected page kholne do, aur role bhi check karo.
// - Token nahi hai -> /login pe redirect, message ke saath
// - Token expire ho gaya -> logout karke /login pe redirect
// - Role galat hai -> /login pe redirect, message ke saath
// NOTE: Ye sirf UI level ki hifazat hai. Asli check backend karta hai -
// backend ke verifyToken (401) aur authorizeRole (403) ke baghair ye guard
// akela kaafi nahi hai. Backend ki route bina token ke kabhi data nahi deta.
import { Navigate, useLocation } from 'react-router-dom'
import { getToken, getLoggedInUser, logout } from '../api.js'

// JWT token ki expiry check karo (token ke andar exp hota hai, seconds mein)
function isTokenExpired(token) {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]))
    return payload.exp && payload.exp * 1000 < Date.now()
  } catch {
    return false
  }
}

function ProtectedRoute({ children, roles }) {
  const location = useLocation()
  const token = getToken()
  const user = getLoggedInUser()

  // 1. Login hi nahi hai -> /login pe bhejo
  if (!token || !user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location.pathname, message: 'Please login first' }}
      />
    )
  }

  // 2. Token expire ho gaya -> logout karke /login pe bhejo
  if (isTokenExpired(token)) {
    logout()
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location.pathname, message: 'Session expired - please login again' }}
      />
    )
  }

  // 3. Role galat hai -> /login pe bhejo (message ke saath)
  if (roles && roles.length > 0 && !roles.includes(user.role)) {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: location.pathname,
          message: 'Not allowed - only ' + roles.join(' / ') + ' can open this page',
        }}
      />
    )
  }

  // Sab theek hai - page kholo
  return children
}

export default ProtectedRoute
