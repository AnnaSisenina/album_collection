import 'dotenv/config'
const PORT = process.env.PORT

const SESSION_SECRET = process.env.RUNTIME_ENV === 'test'
  ? 'secret'
  : process.env.SESSION_SECRET

const MONGO_URI = process.env.RUNTIME_ENV === 'test'
  ? process.env.TEST_MONGO_URI
  : process.env.MONGO_URI

const RUNTIME_ENV = process.env.RUNTIME_ENV


export {
  MONGO_URI,
  PORT,
  SESSION_SECRET,
  RUNTIME_ENV
}