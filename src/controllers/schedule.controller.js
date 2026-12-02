import config from '../config/index.js';
import * as scheduleService from '../services/schedule.service.js';
import * as pricingService from '../services/pricing.service.js';
import { setFlash } from '../middlewares/flash.js';
import HttpError from '../utils/http-error.js';

async function index(req, res, next) {
  try {
    const schedule = await scheduleService.getDaySchedule(req.query.fecha);

    return res.render('schedule', {
      title: 'Horarios',
      ...schedule,
      price: config.turnPrice,
      cancellationHours: config.cancellationHours
    });
  } catch (error) {
    if (error instanceof HttpError) {
      setFlash(res, 'error', error.message);
      return res.redirect('/horarios');
    }

    return next(error);
  }
}

async function showReserve(req, res, next) {
  try {
    const slot = await scheduleService.getSlotForReservation(req.params.slotId);
    const pricing = pricingService.calculate(req.user.age);

    return res.render('reserve', {
      title: 'Reservar turno',
      slot,
      pricing,
      errors: {},
      values: {
        patientName: req.user.fullName,
        patientEmail: req.user.email
      },
      cancellationHours: config.cancellationHours
    });
  } catch (error) {
    if (error instanceof HttpError) {
      setFlash(res, 'error', error.message);
      return res.redirect('/horarios');
    }

    return next(error);
  }
}

export {
  index,
  showReserve
};
