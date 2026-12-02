import mongoose from 'mongoose';
import Appointment from '../models/appointment.model.js';

async function create(data) {
  return Appointment.create(data);
}

async function findById(id) {
  if (!mongoose.isValidObjectId(id)) {
    return null;
  }

  return Appointment.findById(id).lean();
}

async function findByCode(codigo) {
  return Appointment.findOne({ codigo }).lean();
}

async function findByUserId(userId) {
  if (!mongoose.isValidObjectId(userId)) {
    return [];
  }

  return Appointment.find({ userId }).sort({ createdAt: -1 }).lean();
}

async function findAll() {
  return Appointment.find({}).sort({ createdAt: -1 }).lean();
}

async function cancelConfirmed(id) {
  if (!mongoose.isValidObjectId(id)) {
    return null;
  }

  return Appointment.findOneAndUpdate(
    { _id: id, status: 'confirmed' },
    { $set: { status: 'cancelled', cancelledAt: new Date() } },
    { new: true }
  ).lean();
}

export {
  create,
  findById,
  findByCode,
  findByUserId,
  findAll,
  cancelConfirmed
};
