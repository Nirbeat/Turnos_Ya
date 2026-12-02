import express from 'express';
import * as appointmentController from '../controllers/appointment.controller.js';
import * as scheduleController from '../controllers/schedule.controller.js';
import { requireAuth } from '../middlewares/auth.js';
import asyncHandler from '../utils/async-handler.js';

const router = express.Router();

router.get(
  '/turnos/reservar/:slotId',
  requireAuth,
  asyncHandler(scheduleController.showReserve)
);
router.post(
  '/turnos/reservar',
  requireAuth,
  asyncHandler(appointmentController.reserve)
);
router.get(
  '/turnos/confirmacion/:codigo',
  requireAuth,
  asyncHandler(appointmentController.confirmation)
);

router.get('/mis-turnos', requireAuth, asyncHandler(appointmentController.mine));
router.post(
  '/mis-turnos/:id/cancelar',
  requireAuth,
  asyncHandler(appointmentController.cancel)
);

export default router;
