// Password migration - Atlas mein pehle se bane users ke plain-text
// password hash kar do, taake naye bcrypt login se wo bhi login kar saken.
// Run:  cd backend && node scripts/hashPasswords.js
// bcrypt hash $2a$, $2b$ ya $2y$ se shuru hota hai. Baaki sab plain-text
// hai aur hash hona chahiye. Is liye script dobara chalana safe hai -
// jo pehle se hash hai usay chhooega nahi.
require('dotenv').config()
const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')
const { User } = require('../models')

const isHashed = (value) => typeof value === 'string' && /^\$2[aby]\$/.test(value)

async function main() {
  if (!process.env.MONGODB_URI) {
    console.log('MONGODB_URI .env mein nahi hai.')
    process.exit(1)
  }
  await mongoose.connect(process.env.MONGODB_URI)
  const users = await User.find().select('+password')
  let hashed = 0
  for (const user of users) {
    if (!user.password || isHashed(user.password)) continue
    user.password = await bcrypt.hash(user.password, 10)
    await user.save()
    hashed++
  }
  console.log(`users: ${hashed} hashed, ${users.length - hashed} already hashed/skipped`)
  console.log('Password migration complete')
  await mongoose.disconnect()
}

main().catch((err) => { console.error('Password migration failed:', err); process.exit(1) })
