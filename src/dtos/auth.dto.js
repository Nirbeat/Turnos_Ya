function cleanText(value) {
  return typeof value === 'string' ? value.trim() : '';
}

class RegisterRequestDTO {
  constructor(body = {}) {
    this.firstName = cleanText(body.firstName);
    this.lastName = cleanText(body.lastName);
    this.email = cleanText(body.email);
    this.password = typeof body.password === 'string' ? body.password : '';
    this.confirmPassword = typeof body.confirmPassword === 'string' ? body.confirmPassword : '';
    this.dni = cleanText(body.dni);
    this.phone = cleanText(body.phone);
    this.age = body.age === undefined || body.age === null ? '' : String(body.age).trim();
  }
}

class LoginRequestDTO {
  constructor(body = {}) {
    this.email = cleanText(body.email);
    this.password = typeof body.password === 'string' ? body.password : '';
  }
}

class UserResponseDTO {
  constructor(user) {
    this.id = user.id;
    this.firstName = user.firstName;
    this.lastName = user.lastName;
    this.fullName = `${user.firstName} ${user.lastName}`.trim();
    this.email = user.email;
    this.dni = user.dni;
    this.phone = user.phone;
    this.age = user.age;
  }
}

export {
  RegisterRequestDTO,
  LoginRequestDTO,
  UserResponseDTO
};
