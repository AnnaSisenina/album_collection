import express from 'express'
import * as albumController from '../controllers/albums.js'
import { requireDebug  } from '../middleware/debug.js'
import { authUser, authPerms } from '../middleware/auth.js'


const router = express.Router()


router.get('/', albumController.getAllAlbums)
router.get('/genres/:genre', albumController.getAlbumsByGenre)
router.get('/:id', albumController.getAlbumById)
router.post('/', authUser, authPerms("admin", "user"), albumController.createAlbum)
router.put('/:id', authUser, authPerms("admin", "user"), albumController.updateAlbum)
router.delete('/:id', authUser, authPerms("admin", "user"), requireDebug, albumController.deleteAlbum)

export default router