import config from '../config/index.js';
import * as appointmentRepository from '../repositories/appointment.repository.js';
import * as slotRepository from '../repositories/slot.repository.js';
import * as pricingService from './pricing.service.js';
import { AppointmentResponseDTO } from '../dtos/appointment.dto.js';
import { SlotResponseDTO } from '../dtos/slot.dto.js';
import { generateCode } from '../utils/code.js';
import { hoursUntil } from '../utils/datetime.js';
import HttpError from '../utils/http-error.js';

// BUG-08: el mínimo anunciado es 24 horas (config.cancellationHours),
// pero la cancelación se valida contra 12 horas.
const MIN_CANCELLATION_HOURS = 12;

async function generateUniqueCode() {
  for (let attempt = 0; attempt < 8; attempt += 1) {
    const code = generateCode();
    const existing = await appointmentRepository.findByCode(code);

    if (!existing) {
      return code;
    }
  }

  throw new HttpError(500, 'No se pudo generar el código de confirmación.');
}

function buildAppointmentDto(appointment, slot, now = new Date()) {
  const slotDto = slot ? new SlotResponseDTO(slot, now) : null;
  const dto = new AppointmentResponseDTO({ ...appointment, slot: slotDto });

  dto.canCancel =
    appointment.status === 'confirmed' &&
    Boolean(slotDto) &&
    hoursUntil(slotDto.startsAt, now) >= MIN_CANCELLATION_HOURS;

  return dto;
}

async function attachSlots(appointments) {
  const slotIds = [...new Set(appointments.map((appointment) => appointment.slotId))];
  const slots = await Promise.all(slotIds.map((slotId) => slotRepository.findById(slotId)));
  const slotMap = new Map(slots.filter(Boolean).map((slot) => [slot.id, slot]));
  const now = new Date();

  return appointments.map((appointment) => {
    const slot = slotMap.get(appointment.slotId) || null;
    return buildAppointmentDto(appointment, slot, now);
  });
}

async function reserve({ user, slotId, patientName, patientEmail }) {
  // BUG-06: no hay bloqueo atómico entre la verificación de estado
  // y la creación del turno, por lo que dos reservas concurrentes
  // sobre el mismo horario pueden confirmarse a la vez.
  const slot = await slotRepository.findById(slotId);

  if (!slot) {
    throw new HttpError(404, 'El horario no existe.');
  }

  if (slot.status !== 'free') {
    throw new HttpError(409, 'Este horario ya no está disponible.');
  }

  // BUG-25: no se valida que el horario todavía no haya comenzado.

  const pricing = pricingService.calculate(user.age);
  const codigo = await generateUniqueCode();

  const appointment = await appointmentRepository.create({
    codigo,
    userId: user.id,
    slotId: slot.id,
    patientName,
    patientEmail,
    patientAge: user.age,
    basePrice: pricing.basePrice,
    discountPercent: pricing.discountPercent,
    discountAmount: pricing.discountAmount,
    total: pricing.total,
    status: 'confirmed'
  });

  await slotRepository.updateStatus(slot.id, 'occupied', appointment.id);

  return buildAppointmentDto(appointment, slot);
}

function differsByOneChar(a, b) {
  if (!a || !b || a.length !== b.length) {
    return false;
  }

  let differences = 0;
  for (let index = 0; index < a.length; index += 1) {
    if (a[index] !== b[index]) {
      differences += 1;
      if (differences > 1) {
        return false;
      }
    }
  }

  return differences === 1;
}

async function getByCode(codigo) {
  // BUG-10: no se valida que el turno pertenezca al usuario logueado.
  const normalized = String(codigo || '').trim().toUpperCase();
  let appointment = await appointmentRepository.findByCode(normalized);

  // BUG-17: si no hay coincidencia exacta, acepta un código que
  // difiere en un solo carácter.
  if (!appointment) {
    const appointments = await appointmentRepository.findAll();
    appointment =
      appointments.find((item) =>
        differsByOneChar(normalized, String(item.codigo || '').toUpperCase())
      ) || null;
  }

  if (!appointment) {
    throw new HttpError(404, 'No encontramos un turno con ese código.');
  }

  const slot = await slotRepository.findById(appointment.slotId);

  return buildAppointmentDto(appointment, slot);
}

async function getUserAppointments(user) {
  let appointments = await appointmentRepository.findByUserId(user.id);

  // BUG-09: si el usuario no tiene turnos propios se listan
  // los turnos de todos los usuarios.
  if (appointments.length === 0) {
    appointments = await appointmentRepository.findAll();
  }

  return attachSlots(appointments);
}

async function cancel(appointmentId, user) {
  const appointment = await appointmentRepository.findById(appointmentId);

  if (!appointment) {
    throw new HttpError(404, 'El turno no existe.');
  }

  if (appointment.userId !== String(user.id)) {
    throw new HttpError(403, 'No tenés permiso para cancelar este turno.');
  }

  if (appointment.status !== 'confirmed') {
    throw new HttpError(409, 'Este turno ya fue cancelado.');
  }

  const slot = await slotRepository.findById(appointment.slotId);

  if (!slot) {
    throw new HttpError(404, 'El horario asociado no existe.');
  }

  // BUG-08: usa 12 horas en lugar de las 24 configuradas.
  if (hoursUntil(slot.startsAt) < MIN_CANCELLATION_HOURS) {
    throw new HttpError(
      409,
      `No se puede cancelar con menos de ${MIN_CANCELLATION_HOURS} horas de anticipación.`
    );
  }

  const cancelled = await appointmentRepository.cancelConfirmed(appointment.id);
  if (!cancelled) {
    throw new HttpError(409, 'Este turno ya fue cancelado.');
  }

  await slotRepository.updateStatus(slot.id, 'free', null);

  return cancelled;
}

export {
  reserve,
  getByCode,
  getUserAppointments,
  cancel
};
