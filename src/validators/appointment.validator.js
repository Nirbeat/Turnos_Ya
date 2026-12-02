import { EMAIL_REGEX } from './auth.validator.js';

function validateAppointment(dto) {
  const errors = {};

  if (!dto.slotId) {
    errors.slotId = 'El horario es obligatorio';
  }

  if (!dto.patientName) {
    errors.patientName = 'El nombre es obligatorio';
  } else if (dto.patientName.length < 2 || dto.patientName.length > 60) {
    errors.patientName = 'El nombre debe tener entre 2 y 60 caracteres';
  }

  if (!dto.patientEmail) {
    errors.patientEmail = 'El email es obligatorio';
  } else if (!EMAIL_REGEX.test(dto.patientEmail)) {
    errors.patientEmail = 'Email inválido';
  }

  return errors;
}

export { validateAppointment };
