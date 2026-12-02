const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DNI_REGEX = /^\d{7,8}$/;

function validateRegister(dto) {
  const errors = {};

  if (!dto.firstName) {
    errors.firstName = 'El nombre es obligatorio';
  } else if (dto.firstName.length < 2 || dto.firstName.length > 60) {
    errors.firstName = 'El nombre debe tener entre 2 y 60 caracteres';
  }

  if (!dto.lastName) {
    errors.lastName = 'El apellido es obligatorio';
  } else if (dto.lastName.length < 2 || dto.lastName.length > 60) {
    errors.lastName = 'El apellido debe tener entre 2 y 60 caracteres';
  }

  if (!dto.email) {
    errors.email = 'El email es obligatorio';
  } else if (!EMAIL_REGEX.test(dto.email)) {
    errors.email = 'Email inválido';
  }

  if (!dto.password) {
    errors.password = 'La contraseña es obligatoria';
  } else if (dto.password.length < 8) {
    errors.password = 'La contraseña debe tener al menos 8 caracteres';
  } else if (!/[A-Z]/.test(dto.password)) {
    errors.password = 'La contraseña debe tener al menos una mayúscula';
  } else if (!/\d/.test(dto.password)) {
    errors.password = 'La contraseña debe tener al menos un número';
  }

  if (!dto.confirmPassword) {
    errors.confirmPassword = 'Repetí la contraseña';
  } else if (dto.password !== dto.confirmPassword) {
    errors.confirmPassword = 'Las contraseñas no coinciden';
  }

  if (!dto.dni) {
    errors.dni = 'El DNI es obligatorio';
  } else if (!DNI_REGEX.test(dto.dni)) {
    errors.dni = 'El DNI debe tener entre 7 y 8 dígitos';
  }

  if (!dto.phone) {
    errors.phone = 'El teléfono es obligatorio';
  } else if (!/^\d{7,8}$/.test(dto.phone)) {
    errors.phone = 'El teléfono debe tener entre 7 y 8 dígitos';
  }

  if (dto.age === '') {
    errors.age = 'La edad es obligatoria';
  } else {
    const age = Number(dto.age);

    if (!Number.isInteger(age)) {
      errors.age = 'La edad debe ser un número entero';
    } else if (age < 0 || age > 120) {
      errors.age = 'La edad debe estar entre 0 y 120';
    }
  }

  return errors;
}

function validateLogin(dto) {
  const errors = {};

  if (!dto.email) {
    errors.email = 'El email es obligatorio';
  } else if (!EMAIL_REGEX.test(dto.email)) {
    errors.email = 'Email inválido';
  }

  if (!dto.password) {
    errors.password = 'Ingresá tu contraseña';
  }

  return errors;
}

export {
  validateRegister,
  validateLogin,
  EMAIL_REGEX
};
