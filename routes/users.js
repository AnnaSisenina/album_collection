import express from 'express'
import * as usersController from '../controllers/users.js'
import { authUser, authPerms } from '../middleware/auth.js'

const router = express.Router()

router.get("/", authUser, authPerms("admin"), usersController.getAllUsers);
router.delete("/:id", authUser, authPerms("admin"), usersController.deleteUser);

export default router