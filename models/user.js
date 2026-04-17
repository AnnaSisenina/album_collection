import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'

const roles = ['admin', 'user']

const userSchema = new mongoose.Schema ({
  name: { type: String, required: [true, 'A username must be provided'] },
  email: {
    type: String,
    required: [true, 'An email must be provided'],
    unique: true,
    validate: {
        validator: async function (value) {
          const User = this.constructor 
          const checkUser = await User.findOne({ email: value })
          if (checkUser && checkUser._id.equals(this._id)) return true
          return !checkUser
        },
        message: "User with this email already exists",
      }, 
  },
  password: {
    type: String,
    required: [true, 'A password must be provided'],
  },
  role: { type: String,
          required: [true, 'User role must be provided'],
          enum: roles, default: 'user'
  }
})

userSchema.pre('save', async function() {
  if (!this.isModified('password')) return 

  const saltRounds = 10
  this.password = await bcrypt.hash(this.password, saltRounds)
});

export default mongoose.model('User', userSchema)