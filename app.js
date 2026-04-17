import express from "express";
import albumRoutes from './routes/albums.js'
import authRoutes from './routes/auth.js'
import usersRoutes from './routes/users.js'
import { requestLogger } from './middleware/logger.js';
import connectMongoDB from './db/mongodb.js'
import "dotenv/config";
import errorHandler from './middleware/errorHandler.js'
import session from 'express-session'
import MongoDBStore from 'connect-mongo'
import passport from 'passport'
import { initializePassport } from './config/passport.js'
import { MONGO_URI } from './utils/config.js'
import cookieParser from 'cookie-parser'


const app = express();

app.use(cookieParser())

app.use(express.json());
app.use(express.urlencoded({ extended: true }))
app.use(requestLogger)

//session
app.use(session({
  name: 'session_id',
  secret: 'super_secret',
  resave: false,  
  saveUninitialized: false, 
  store: MongoDBStore.create({
    mongoUrl: process.env.MONGO_URI,
    collection: 'passport-sessions',
  }),
}))

//passport
initializePassport()
app.use(passport.initialize())
app.use(passport.session())

app.use(express.static('public'))
app.use('/albums', albumRoutes)
app.use('/auth', authRoutes)
app.use('/users', usersRoutes)

app.get('/auth/register', (req, res) => {
  res.sendFile('register.html', { root: 'public' })
})

app.get('/auth/login', (req, res) => {
  res.sendFile('login.html', { root: 'public' })
})

app.use(errorHandler)

try {
  await connectMongoDB(MONGO_URI)
} catch (error) {
  console.log(error)
}

export default app