import mongoose from 'mongoose';
import Slot from '../models/slot.model.js';

async function findById(id) {
  if (!mongoose.isValidObjectId(id)) {
    return null;
  }

  return Slot.findById(id).lean();
}

async function findByDate(fecha) {
  return Slot.find({ fecha }).sort({ hora: 1 }).lean();
}

async function findByDateAndTime(fecha, hora) {
  return Slot.findOne({ fecha, hora }).lean();
}

async function createMany(slots) {
  return Slot.insertMany(slots);
}

async function updateStatus(id, status, appointmentId = null) {
  if (!mongoose.isValidObjectId(id)) {
    return null;
  }

  return Slot.findByIdAndUpdate(
    id,
    { $set: { status, appointmentId } },
    { new: true }
  ).lean();
}

export {
  findById,
  findByDate,
  findByDateAndTime,
  createMany,
  updateStatus
};
