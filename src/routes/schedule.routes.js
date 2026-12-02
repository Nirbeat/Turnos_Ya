import express from 'express';
import * as scheduleController from '../controllers/schedule.controller.js';
import { requireAuth } from '../middlewares/auth.js';
import asyncHandler from '../utils/async-handler.js';

const router = express.Router();

router.get('/horarios', requireAuth, asyncHandler(scheduleController.index));

export default router;
