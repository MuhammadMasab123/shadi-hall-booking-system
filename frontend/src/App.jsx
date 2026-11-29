// App.jsx - React Router + Protected Routes
// Pehle App sirf buttons se forms switch karta tha, ab har form ka apna URL hai.
// Flow: React Router -> ProtectedRoute (token + role check) -> Form component
//       -> Axios (api.js) -> Express -> Routes -> Controller -> MongoDB
import { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, NavLink, Navigate, useNavigate } from 'react-router-dom'
import LandingPage from './components/LandingPage.jsx'
import ManageData from './components/ManageData.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import { getLoggedInUser, logout } from './api.js'
import SignupForm from './components/SignupForm.jsx'
import LoginForm from './components/LoginForm.jsx'
import ForgotPasswordForm from './components/ForgotPasswordForm.jsx'
import SearchHallForm from './components/SearchHallForm.jsx'
import AvailabilityCheckForm from './components/AvailabilityCheckForm.jsx'
import BookingForm from './components/BookingForm.jsx'
import PaymentForm from './components/PaymentForm.jsx'
import AddHallForm from './components/AddHallForm.jsx'
import EditHallForm from './components/EditHallForm.jsx'
import AddServiceForm from './components/AddServiceForm.jsx'
import ProfileUpdateForm from './components/ProfileUpdateForm.jsx'
import ChangePasswordForm from './components/ChangePasswordForm.jsx'
import ContactForm from './components/ContactForm.jsx'
import FeedbackForm from './components/FeedbackForm.jsx'

// Har form page ke around container (spacing ke liye)
function Page({ children }) {
  return <div className="container mt-4 mb-5">{children}</div>
}

// Forms index page - saare form routes ek jagah, role ke hisaab se
function FormsPage() {
  const [user] = useState(getLoggedInUser())
  const isCustomer = user && user.role === 'Customer'
  const isAdminManager = user && (user.role === 'Admin' || user.role === 'Hall Manager')
  const links = [
    { to: '/signup', label: '1. Signup Form', show: true },
    { to: '/login', label: '2. Login Form', show: true },
    { to: '/forgot-password', label: '3. Forgot Password Form', show: true },
    { to: '/search', label: '4. Search Hall Form', show: true },
    { to: '/availability', label: '5. Availability Check Form', show: true },
    { to: '/booking', label: '6. Booking Form (Customer only)', show: isCustomer },
    { to: '/payment', label: '7. Payment Form (Customer only)', show: isCustomer },
    { to: '/add-hall', label: '8. Add Hall Form (Admin + Hall Manager)', show: isAdminManager },
    { to: '/edit-hall', label: '9. Edit Hall Form (Admin + Hall Manager)', show: isAdminManager },
    { to: '/add-service', label: '10. Add Service / Package Form (Admin + Hall Manager)', show: isAdminManager },
    { to: '/profile', label: '11. Profile Update Form (Login required)', show: !!user },
    { to: '/change-password', label: '12. Change Password Form (Login required)', show: !!user },
    { to: '/contact', label: '13. Contact Us Form', show: true },
    { to: '/feedback', label: '14. Feedback / Review Form', show: true },
    { to: '/manage-data', label: 'Manage Data - View / Edit / Delete (Admin + Hall Manager)', show: isAdminManager },
  ]
  return (
    <div className="container mt-4 mb-5">
      <h2 className="text-center mb-4">All Forms</h2>
      <div className="d-flex flex-wrap gap-2 justify-content-center">
        {links.filter((l) => l.show).map((l) => (
          <NavLink key={l.to} to={l.to} className="btn btn-outline-primary">
            {l.label}
          </NavLink>
        ))}
      </div>
      {!user && <p className="text-center text-muted mt-3">Login karo to Booking, Payment, Profile aur Manage Data ke links bhi dikhenge.</p>}
    </div>
  )
}

// Top navbar - routes ke links, role ke hisaab se dikhte hain
function TopNav() {
  const [user, setUser] = useState(getLoggedInUser())
  const navigate = useNavigate()
  useEffect(() => {
    const timer = setInterval(() => setUser(getLoggedInUser()), 1000)
    return () => clearInterval(timer)
  }, [])
  const isCustomer = user && user.role === 'Customer'
  const isAdminManager = user && (user.role === 'Admin' || user.role === 'Hall Manager')
  const handleLogout = () => {
    logout()
    setUser(null)
    navigate('/login')
  }
  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark sticky-top">
      <div className="container">
        <NavLink className="navbar-brand fw-bold" to="/">ShadiHall</NavLink>
        <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#topNavMenu">
          <span className="navbar-toggler-icon"></span>
        </button>
        <div className="collapse navbar-collapse" id="topNavMenu">
          <ul className="navbar-nav ms-auto">
            <li className="nav-item"><NavLink className="nav-link" to="/">Home</NavLink></li>
            <li className="nav-item"><NavLink className="nav-link" to="/forms">Forms</NavLink></li>
            <li className="nav-item"><NavLink className="nav-link" to="/search">Search</NavLink></li>
            <li className="nav-item"><NavLink className="nav-link" to="/availability">Availability</NavLink></li>
            {isCustomer && <li className="nav-item"><NavLink className="nav-link" to="/booking">Booking</NavLink></li>}
            {isCustomer && <li className="nav-item"><NavLink className="nav-link" to="/payment">Payment</NavLink></li>}
            {isAdminManager && <li className="nav-item"><NavLink className="nav-link" to="/add-hall">Add Hall</NavLink></li>}
            {isAdminManager && <li className="nav-item"><NavLink className="nav-link" to="/edit-hall">Edit Hall</NavLink></li>}
            {isAdminManager && <li className="nav-item"><NavLink className="nav-link" to="/add-service">Add Service</NavLink></li>}
            {isAdminManager && <li className="nav-item"><NavLink className="nav-link" to="/manage-data">Manage Data</NavLink></li>}
            {user && <li className="nav-item"><NavLink className="nav-link" to="/profile">Profile</NavLink></li>}
            <li className="nav-item"><NavLink className="nav-link" to="/contact">Contact</NavLink></li>
            <li className="nav-item"><NavLink className="nav-link" to="/feedback">Feedback</NavLink></li>
            {!user && <li className="nav-item"><NavLink className="nav-link" to="/login">Login</NavLink></li>}
            {!user && <li className="nav-item"><NavLink className="nav-link" to="/signup">Signup</NavLink></li>}
          </ul>
          {user && (
            <span className="navbar-text ms-3">
              {user.email} ({user.role})
              <button className="btn btn-outline-light btn-sm ms-2" onClick={handleLogout}>Logout</button>
            </span>
          )}
        </div>
      </div>
    </nav>
  )
}

function App() {
  return (
    <BrowserRouter>
      <TopNav />
      <Routes>
        {/* ===== PUBLIC ROUTES - bina login ke khulte hain ===== */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/forms" element={<FormsPage />} />
        <Route path="/signup" element={<Page><SignupForm /></Page>} />
        <Route path="/login" element={<Page><LoginForm /></Page>} />
        <Route path="/forgot-password" element={<Page><ForgotPasswordForm /></Page>} />
        <Route path="/search" element={<Page><SearchHallForm /></Page>} />
        <Route path="/availability" element={<Page><AvailabilityCheckForm /></Page>} />
        <Route path="/contact" element={<Page><ContactForm /></Page>} />
        <Route path="/feedback" element={<Page><FeedbackForm /></Page>} />

        {/* ===== PROTECTED ROUTES - login zaroori hai ===== */}
        <Route path="/profile" element={<ProtectedRoute><Page><ProfileUpdateForm /></Page></ProtectedRoute>} />
        <Route path="/change-password" element={<ProtectedRoute><Page><ChangePasswordForm /></Page></ProtectedRoute>} />

        {/* ===== CUSTOMER ONLY ===== */}
        <Route path="/booking" element={<ProtectedRoute roles={['Customer']}><Page><BookingForm /></Page></ProtectedRoute>} />
        <Route path="/payment" element={<ProtectedRoute roles={['Customer']}><Page><PaymentForm /></Page></ProtectedRoute>} />

        {/* ===== ADMIN + HALL MANAGER ONLY ===== */}
        <Route path="/add-hall" element={<ProtectedRoute roles={['Admin', 'Hall Manager']}><Page><AddHallForm /></Page></ProtectedRoute>} />
        <Route path="/edit-hall" element={<ProtectedRoute roles={['Admin', 'Hall Manager']}><Page><EditHallForm /></Page></ProtectedRoute>} />
        <Route path="/add-service" element={<ProtectedRoute roles={['Admin', 'Hall Manager']}><Page><AddServiceForm /></Page></ProtectedRoute>} />
        <Route path="/manage-data" element={<ProtectedRoute roles={['Admin', 'Hall Manager']}><Page><ManageData /></Page></ProtectedRoute>} />

        {/* Galat URL ho to Home pe bhej do */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
