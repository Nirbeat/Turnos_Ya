import express from 'express';
import * as userController from '../controllers/user.controller.js';
import { requireAuth } from '../middlewares/auth.js';
import asyncHandler from '../utils/async-handler.js';

const router = express.Router();

router.get('/perfil/:id', requireAuth, asyncHandler(userController.showProfile));
router.post('/perfil/:id', requireAuth, asyncHandler(userController.updateProfile));

export default router;
