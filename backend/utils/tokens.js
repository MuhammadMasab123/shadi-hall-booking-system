// JWT tokens - ek hi jagah se token banana aur check karna
// Reference project ke utils/tokens.js jaisa, Shadi Hall ke hisaab se (CommonJS).
const jwt = require('jsonwebtoken')

// JWT_SECRET .env se aata hai - fallback secret NAHI hai.
// Agar secret missing ho to server index.js pehle hi band ho jayega.
const ACCESS_TTL = process.env.JWT_EXPIRES_IN || '1d'

// Token banao - role SIRF database wale user se aata hai
// (user.role || user.userType). Login request se role kabhi nahi liya jata.
function signAccessToken(user, extra = {}) {
  return jwt.sign(
    { id: user._id, email: user.email, role: user.role || user.userType || 'Customer', ...extra },
    process.env.JWT_SECRET,
    { algorithm: 'HS256', expiresIn: ACCESS_TTL }
  )
}

function verifyAccessToken(token) {
  return jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] })
}

module.exports = { signAccessToken, verifyAccessToken }
