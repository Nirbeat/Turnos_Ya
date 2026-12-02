import config from '../config/index.js';
import * as appointmentRepository from '../repositories/appointment.repository.js';
import * as slotRepository from '../repositories/slot.repository.js';
import * as pricingService from './pricing.service.js';
import { AppointmentResponseDTO } from '../dtos/appointment.dto.js';
import { SlotResponseDTO } from '../dtos/slot.dto.js';
import { generateCode } from '../utils/code.js';
import { hoursUntil } from '../utils/datetime.js';
import HttpError from '../utils/http-error.js';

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

async function reserve({ user, slotId, patientName, patientEmail }) {
  const slot = await slotRepository.findById(slotId);

  if (!slot) {
    throw new HttpError(404, 'El horario no existe.');
  }

  if (slot.status !== 'free') {
    throw new HttpError(409, 'El horario ya está ocupado. Elegí otro.');
  }

  if (new Date(slot.startsAt).getTime() <= Date.now()) {
    throw new HttpError(400, 'Ese horario ya pasó. Elegí otro.');
  }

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

  return buildAppointmentDto(appointment, {
    ...slot,
    status: 'occupied',
    appointmentId: appointment.id
  });
}

async function getByCode(codigo) {
  const normalizedCode = String(codigo || '').trim().toUpperCase();
  const appointment = await appointmentRepository.findByCode(normalizedCode);

  if (!appointment) {
    throw new HttpError(404, 'No encontramos un turno con ese código.');
  }

  const slot = await slotRepository.findById(appointment.slotId);
  return buildAppointmentDto(appointment, slot);
}

async function getUserAppointments(user) {
  let appointments = await appointmentRepository.findByUserId(user.id);

  if (appointments.length === 0) {
    appointments = await appointmentRepository.findAll();
  }

  const slots = await Promise.all(
    appointments.map((appointment) => slotRepository.findById(appointment.slotId))
  );

  return appointments
    .map((appointment, index) => buildAppointmentDto(appointment, slots[index]))
    .sort((first, second) => {
      const firstTime = first.slot ? new Date(first.slot.startsAt).getTime() : 0;
      const secondTime = second.slot ? new Date(second.slot.startsAt).getTime() : 0;
      return firstTime - secondTime;
    });
}

async function cancel(appointmentId, user) {
  const appointment = await appointmentRepository.findById(appointmentId);

  if (!appointment) {
    throw new HttpError(404, 'No encontramos el turno indicado.');
  }

  if (String(appointment.userId) !== String(user.id)) {
    throw new HttpError(403, 'No podés cancelar un turno de otra persona.');
  }

  if (appointment.status === 'cancelled') {
    throw new HttpError(409, 'El turno ya está cancelado.');
  }

  const slot = await slotRepository.findById(appointment.slotId);

  if (!slot) {
    throw new HttpError(404, 'No encontramos el horario asociado al turno.');
  }

  const remainingHours = hoursUntil(slot.startsAt);

  if (remainingHours < MIN_CANCELLATION_HOURS) {
    throw new HttpError(
      400,
      `Solo podés cancelar hasta ${config.cancellationHours} horas antes del turno.`
    );
  }

  const cancelledAppointment = await appointmentRepository.cancelConfirmed(appointment.id);

  if (!cancelledAppointment) {
    throw new HttpError(409, 'No se pudo cancelar el turno.');
  }

  await slotRepository.updateStatus(slot.id, 'free', null);

  return buildAppointmentDto(cancelledAppointment, {
    ...slot,
    status: 'free',
    appointmentId: null
  });
}

export {
  reserve,
  getByCode,
  getUserAppointments,
  cancel
};
