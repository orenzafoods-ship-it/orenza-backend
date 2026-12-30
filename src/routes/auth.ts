import { Router } from 'express'
import { login, logout } from '../controllers/auth.ts'

export default Router().post('/login', login).post('/logout', logout)
