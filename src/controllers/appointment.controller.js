import config from '../config/index.js';
import * as appointmentService from '../services/appointment.service.js';
import * as scheduleService from '../services/schedule.service.js';
import * as pricingService from '../services/pricing.service.js';
import { AppointmentRequestDTO } from '../dtos/appointment.dto.js';
import { validateAppointment } from '../validators/appointment.validator.js';
import { setFlash } from '../middlewares/flash.js';
import HttpError from '../utils/http-error.js';

async function reserve(req, res, next) {
  const dto = new AppointmentRequestDTO(req.body);
  const errors = validateAppointment(dto);

  if (Object.keys(errors).length > 0) {
    try {
      const slot = await scheduleService.getSlotForReservation(dto.slotId);
      const pricing = pricingService.calculate(req.user.age);

      return res.status(400).render('reserve', {
        title: 'Reservar turno',
        slot,
        pricing,
        errors,
        values: dto,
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

  try {
    const appointment = await appointmentService.reserve({
      user: req.user,
      slotId: dto.slotId,
      patientName: dto.patientName,
      patientEmail: dto.patientEmail
    });

    return res.redirect(`/turnos/confirmacion/${appointment.code}`);
  } catch (error) {
    if (error instanceof HttpError) {
      setFlash(res, 'error', error.message);
      return res.redirect('/horarios');
    }

    return next(error);
  }
}

async function confirmation(req, res, next) {
  try {
    const appointment = await appointmentService.getByCode(req.params.codigo);

    return res.render('confirmation', {
      title: 'Turno confirmado',
      appointment
    });
  } catch (error) {
    return next(error);
  }
}

async function mine(req, res, next) {
  try {
    const appointments = await appointmentService.getUserAppointments(req.user);

    return res.render('appointments', {
      title: 'Mis turnos',
      appointments,
      cancellationHours: config.cancellationHours
    });
  } catch (error) {
    return next(error);
  }
}

async function cancel(req, res, next) {
  try {
    const appointment = await appointmentService.cancel(req.params.id, req.user);
    setFlash(res, 'success', `Turno ${appointment.code} cancelado correctamente.`);
    return res.redirect('/mis-turnos');
  } catch (error) {
    if (error instanceof HttpError) {
      setFlash(res, 'error', error.message);
      return res.redirect('/mis-turnos');
    }

    return next(error);
  }
}

export {
  reserve,
  confirmation,
  mine,
  cancel
};
