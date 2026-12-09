import express from 'express';
import * as authController from '../controllers/auth.controller.js';
import authRoutes from './auth.routes.js';
import scheduleRoutes from './schedule.routes.js';
import appointmentRoutes from './appointment.routes.js';
import userRoutes from './user.routes.js';
import docsRoutes from './docs.routes.js';

const router = express.Router();

router.get('/', authController.redirectHome);

router.use(authRoutes);
router.use(scheduleRoutes);
router.use(appointmentRoutes);
router.use(userRoutes);
router.use('/api-docs', docsRoutes);

export default router;
