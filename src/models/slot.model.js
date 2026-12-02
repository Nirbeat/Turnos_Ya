import mongoose from 'mongoose';

const slotSchema = new mongoose.Schema(
  {
    fecha: {
      type: String,
      required: true,
      match: /^\d{4}-\d{2}-\d{2}$/
    },
    hora: {
      type: String,
      required: true,
      match: /^\d{2}:\d{2}$/
    },
    startsAt: {
      type: Date,
      required: true
    },
    status: {
      type: String,
      enum: ['free', 'occupied'],
      default: 'free'
    },
    appointmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Appointment',
      default: null
    }
  },
  { timestamps: true }
);

slotSchema.index({ fecha: 1, hora: 1 }, { unique: true });
slotSchema.index({ fecha: 1, status: 1 });

export default mongoose.models.Slot || mongoose.model('Slot', slotSchema);
