import * as slotDao from '../dao/slot.dao.js';

function mapSlot(doc) {
  if (!doc) {
    return null;
  }

  return {
    id: String(doc._id),
    fecha: doc.fecha,
    hora: doc.hora,
    startsAt: doc.startsAt,
    status: doc.status,
    appointmentId: doc.appointmentId ? String(doc.appointmentId) : null,
    createdAt: doc.createdAt
  };
}

async function findById(id) {
  return mapSlot(await slotDao.findById(id));
}

async function findByDate(fecha) {
  const slots = await slotDao.findByDate(fecha);
  return slots.map(mapSlot);
}

async function findByDateAndTime(fecha, hora) {
  return mapSlot(await slotDao.findByDateAndTime(fecha, hora));
}

async function createMany(slots) {
  const created = await slotDao.createMany(slots);
  return created.map((slot) => mapSlot(slot.toObject()));
}

async function updateStatus(id, status, appointmentId = null) {
  return mapSlot(await slotDao.updateStatus(id, status, appointmentId));
}

export {
  findById,
  findByDate,
  findByDateAndTime,
  createMany,
  updateStatus
};
