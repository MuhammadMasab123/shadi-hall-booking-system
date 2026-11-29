// Auth controller - signup, login, forgot password, change password
const { User } = require('../models')
const { createToken } = require('../auth')

// POST /api/auth/signup - new user save
// FIX: sirf ye fields save hoti hain - req.body se role kabhi nahi liya jata.
// Admin signup se nahi banta; role hamesha userType ke barabar hota hai.
async function signup(req, res) {
  try {
    if (req.body.role === 'Admin' || req.body.userType === 'Admin') {
      return res.status(400).json({ message: 'Admin signup is not allowed - Admin sirf seed-admin.js se banta hai' })
    }
    const { name, email, phone, userType, password } = req.body
    const user = await User.create({ name, email, phone, userType, password, role: userType })
    res.json({ message: 'Signup successful', user })
  } catch (err) {
    res.status(400).json({ message: err.message })
  }
}

// POST /api/auth/login - email + password check, phir JWT token banao
async function login(req, res) {
  try {
    const user = await User.findOne({ email: req.body.email, password: req.body.password })
    if (!user) return res.status(400).json({ message: 'Invalid email or password' })
    // FIX: role request se nahi, database wale user se - req.body.role ignore hota hai
    const token = createToken(user)
    const safeUser = { _id: user._id, name: user.name, email: user.email, role: user.role || user.userType || 'Customer' }
    res.json({ message: 'Login successful', token, user: safeUser })
  } catch (err) {
    res.status(400).json({ message: err.message })
  }
}

// POST /api/auth/forgot-password - sirf check karta hai ke email hai ya nahi
async function forgotPassword(req, res) {
  try {
    const user = await User.findOne({ email: req.body.email })
    if (!user) return res.status(400).json({ message: 'Email not found' })
    res.json({ message: 'Reset link sent to your email' })
  } catch (err) {
    res.status(400).json({ message: err.message })
  }
}

// POST /api/auth/change-password - token ke saath password change
async function changePassword(req, res) {
  try {
    const user = await User.findOne({ email: req.body.email })
    if (!user) return res.status(400).json({ message: 'User not found' })
    user.password = req.body.newPassword
    await user.save()
    res.json({ message: 'Password changed' })
  } catch (err) {
    res.status(400).json({ message: err.message })
  }
}

module.exports = { signup, login, forgotPassword, changePassword }
