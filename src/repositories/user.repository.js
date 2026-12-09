import * as userDao from '../dao/user.dao.js';

function mapUser(doc) {
  if (!doc) {
    return null;
  }

  return {
    id: String(doc._id),
    firstName: doc.firstName,
    lastName: doc.lastName,
    email: doc.email,
    passwordHash: doc.passwordHash,
    dni: doc.dni,
    phone: doc.phone,
    age: doc.age,
    createdAt: doc.createdAt
  };
}

async function create(data) {
  const user = await userDao.create(data);
  return mapUser(user.toObject());
}

async function findById(id) {
  return mapUser(await userDao.findById(id));
}

async function findByEmail(email) {
  return mapUser(await userDao.findByEmail(email));
}

async function findByDni(dni) {
  return mapUser(await userDao.findByDni(dni));
}

async function existsByEmail(email) {
  return Boolean(await userDao.existsByEmail(email));
}

async function existsByDni(dni) {
  return Boolean(await userDao.existsByDni(dni));
}

async function updateById(id, data) {
  return mapUser(await userDao.updateById(id, data));
}

export {
  create,
  findById,
  findByEmail,
  findByDni,
  existsByEmail,
  existsByDni,
  updateById
};
