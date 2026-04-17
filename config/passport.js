import passport from 'passport'
import LocalStrategy from 'passport-local'
import bcrypt from 'bcryptjs'
import User from "../models/user.js";

export const initializePassport = () => {
  passport.use(new LocalStrategy( { usernameField: 'email' }, async function verify(email, password, cb) {
    try {
      
      const user = await User.findOne({ email })
      const passwordCorrect = user === null
        ? false
        : await bcrypt.compare(password, user.password)

      if (!(user && passwordCorrect)) {
        return cb(null, false, { message: 'Incorrect user email or password.' })
      }
      return cb(null, user)
    } catch (err) {
      return cb(err)
    }
  }))

  passport.serializeUser(function(user, cb) {
    process.nextTick(function() {
      cb(null, { id: user.id, email: user.email, role: user.role })
    })
  })

  passport.deserializeUser(function(user, cb) {
    process.nextTick(function() {
      return cb(null, user)
    })
  })
}
