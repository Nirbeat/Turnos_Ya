import mongoose from 'mongoose';
import User from '../models/user.model.js';

async function create(data) {
  return User.create(data);
}

async function findById(id) {
  if (!mongoose.isValidObjectId(id)) {
    return null;
  }

  return User.findById(id).lean();
}

async function findByEmail(email) {
  return User.collection.findOne({ email });
}

async function findByDni(dni) {
  return User.findOne({ dni }).lean();
}

async function existsByEmail(email) {
  return User.exists({ email });
}

async function existsByDni(dni) {
  return User.exists({ dni });
}

async function updateById(id, data) {
  if (!mongoose.isValidObjectId(id)) {
    return null;
  }

  return User.findByIdAndUpdate(id, { $set: data }, { new: true }).lean();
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
