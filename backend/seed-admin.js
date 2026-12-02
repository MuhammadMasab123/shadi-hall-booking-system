// Seed Admin - ek dafa chalao, phir Admin login se kaam chalega
// Signup se Admin nahi banta (fix ke baad), is liye pehla Admin yahan se banao.
// Run:  backend/.env mein ADMIN_EMAIL + ADMIN_PASSWORD likho, phir:
//       cd backend && node seed-admin.js
// Note: ye script sirf naya Admin banata hai - agar email pehle se hai to
// kuch change nahi karta, aur password kabhi chat/GitHub mein share mat karo.
require('dotenv').config()
const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')
const { User } = require('./models')

async function main() {
  const email = process.env.ADMIN_EMAIL
  const password = process.env.ADMIN_PASSWORD
  const name = process.env.ADMIN_NAME || 'Admin'
  if (!email || !password) {
    console.log('ADMIN_EMAIL aur ADMIN_PASSWORD .env mein likho, phir dobara chalao.')
    process.exit(1)
  }
  if (!process.env.MONGODB_URI) {
    console.log('MONGODB_URI .env mein nahi hai.')
    process.exit(1)
  }
  await mongoose.connect(process.env.MONGODB_URI)
  const existing = await User.findOne({ email })
  if (existing) {
    console.log('Ye email pehle se hai (' + existing.email + ', role: ' + (existing.role || existing.userType) + ') - kuch change nahi kiya.')
  } else {
    const hashedPassword = await bcrypt.hash(password, 10) // Admin ka password bhi hash karke save karo
    await User.create({ name, email, phone: '', userType: 'Admin', role: 'Admin', password: hashedPassword })
    console.log('Admin ban gaya: ' + email + ' - ab is email se login karo (Login pe role select nahi karna).')
  }
  await mongoose.disconnect()
}

main().catch((err) => { console.log('Seed error:', err.message); process.exit(1) })
