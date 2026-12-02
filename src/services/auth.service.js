import * as userRepository from '../repositories/user.repository.js';
import { hashPassword, comparePassword } from '../utils/password.js';
import { UserResponseDTO } from '../dtos/auth.dto.js';
import HttpError from '../utils/http-error.js';

async function register(dto) {
  if (await userRepository.existsByEmail(dto.email)) {
    throw new HttpError(409, 'El email ya está registrado', { field: 'email' });
  }

  if (await userRepository.existsByDni(dto.dni)) {
    throw new HttpError(409, 'El DNI ya está registrado', { field: 'dni' });
  }

  const passwordHash = await hashPassword(dto.password);

  try {
    const user = await userRepository.create({
      firstName: dto.firstName,
      lastName: dto.lastName,
      email: dto.email,
      passwordHash,
      dni: dto.dni,
      phone: dto.phone,
      age: Number(dto.age)
    });

    return new UserResponseDTO(user);
  } catch (error) {
    if (error.code === 11000) {
      const duplicatedEmail = Boolean(error.keyPattern && error.keyPattern.email);
      const field = duplicatedEmail ? 'email' : 'dni';
      const message = duplicatedEmail
        ? 'El email ya está registrado'
        : 'El DNI ya está registrado';

      throw new HttpError(409, message, { field });
    }

    throw error;
  }
}

async function authenticate(dto) {
  const user = await userRepository.findByEmail(dto.email);

  if (!user) {
    throw new HttpError(401, 'Email o contraseña incorrectos');
  }

  const passwordMatches = await comparePassword(dto.password, user.passwordHash);

  if (!passwordMatches) {
    throw new HttpError(401, 'Email o contraseña incorrectos');
  }

  return new UserResponseDTO(user);
}

async function getUserById(id) {
  const user = await userRepository.findById(id);
  return user ? new UserResponseDTO(user) : null;
}

export {
  register,
  authenticate,
  getUserById
};
