import * as slotRepository from '../repositories/slot.repository.js';
import { SlotResponseDTO } from '../dtos/slot.dto.js';
import {
  todayInTimeZone,
  isValidDateString,
  addDays
} from '../utils/datetime.js';
import HttpError from '../utils/http-error.js';

async function getDaySchedule(fecha) {
  const today = todayInTimeZone();
  const selectedDate = fecha || today;

  if (!isValidDateString(selectedDate)) {
    throw new HttpError(400, 'La fecha ingresada no es válida.');
  }

  const slots = await slotRepository.findByDate(selectedDate);
  const now = new Date();

  const slotDtos = slots.map((slot) => {
    const dto = new SlotResponseDTO(slot, now);
    dto.isFree = slot.status !== 'cancelled';
    return dto;
  });

  return {
    date: selectedDate,
    today,
    prevDate: addDays(selectedDate, -1),
    nextDate: addDays(selectedDate, 1),
    canGoPrev: selectedDate > today,
    slots: slotDtos
  };
}

async function getSlotForReservation(slotId) {
  const slot = await slotRepository.findById(slotId);

  if (!slot) {
    throw new HttpError(404, 'El horario no existe.');
  }

  if (slot.status !== 'free') {
    throw new HttpError(409, 'Este horario ya no está disponible.');
  }

  return new SlotResponseDTO(slot);
}

export {
  getDaySchedule,
  getSlotForReservation
};
