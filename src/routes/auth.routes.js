import express from 'express';
import * as authController from '../controllers/auth.controller.js';
import { guestOnly } from '../middlewares/auth.js';
import asyncHandler from '../utils/async-handler.js';

const router = express.Router();

router.get('/registro', guestOnly, authController.showRegister);
router.post('/registro', guestOnly, asyncHandler(authController.register));

router.get('/login', guestOnly, authController.showLogin);
router.post('/login', guestOnly, asyncHandler(authController.login));

router.post('/logout', authController.logout);

export default router;
