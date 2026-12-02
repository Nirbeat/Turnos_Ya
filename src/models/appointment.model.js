import mongoose from 'mongoose';

const appointmentSchema = new mongoose.Schema(
  {
    codigo: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    slotId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Slot',
      required: true
    },
    patientName: {
      type: String,
      required: true,
      trim: true
    },
    patientEmail: {
      type: String,
      required: true,
      trim: true
    },
    patientAge: {
      type: Number,
      required: true
    },
    basePrice: {
      type: Number,
      required: true
    },
    discountPercent: {
      type: Number,
      default: 0
    },
    discountAmount: {
      type: Number,
      default: 0
    },
    total: {
      type: Number,
      required: true
    },
    status: {
      type: String,
      enum: ['confirmed', 'cancelled'],
      default: 'confirmed'
    },
    cancelledAt: {
      type: Date,
      default: null
    }
  },
  { timestamps: true }
);

appointmentSchema.index({ userId: 1, status: 1 });
appointmentSchema.index({ slotId: 1 });

export default mongoose.models.Appointment || mongoose.model('Appointment', appointmentSchema);
