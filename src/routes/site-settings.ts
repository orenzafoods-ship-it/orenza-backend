import { Router } from 'express'
import { getFields, getSettings, putSettings } from '../controllers/settings.ts'
import { requireAuth } from '../middleware/auth.ts'

export default Router().get('/', getSettings).get('/fields', requireAuth, getFields).put('/', requireAuth, putSettings)
