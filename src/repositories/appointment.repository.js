import * as appointmentDao from '../dao/appointment.dao.js';

function mapAppointment(doc) {
  if (!doc) {
    return null;
  }

  return {
    id: String(doc._id),
    codigo: doc.codigo,
    userId: String(doc.userId),
    slotId: String(doc.slotId),
    patientName: doc.patientName,
    patientEmail: doc.patientEmail,
    patientAge: doc.patientAge,
    basePrice: doc.basePrice,
    discountPercent: doc.discountPercent,
    discountAmount: doc.discountAmount,
    total: doc.total,
    status: doc.status,
    createdAt: doc.createdAt,
    cancelledAt: doc.cancelledAt
  };
}

async function create(data) {
  return mapAppointment(await appointmentDao.create(data));
}

async function findById(id) {
  return mapAppointment(await appointmentDao.findById(id));
}

async function findByCode(codigo) {
  return mapAppointment(await appointmentDao.findByCode(codigo));
}

async function findByUserId(userId) {
  const appointments = await appointmentDao.findByUserId(userId);
  return appointments.map(mapAppointment);
}

async function findAll() {
  const appointments = await appointmentDao.findAll();
  return appointments.map(mapAppointment);
}

async function cancelConfirmed(id) {
  return mapAppointment(await appointmentDao.cancelConfirmed(id));
}

export {
  create,
  findById,
  findByCode,
  findByUserId,
  findAll,
  cancelConfirmed
};
