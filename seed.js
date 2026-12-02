import 'dotenv/config';
import mongoose from 'mongoose';
import config from './src/config/index.js';
import { connectDatabase } from './src/config/database.js';
import User from './src/models/user.model.js';
import Slot from './src/models/slot.model.js';
import Appointment from './src/models/appointment.model.js';
import { hashPassword } from './src/utils/password.js';
import {
  todayInTimeZone,
  addDays,
  buildStartsAt,
  minutesToTime
} from './src/utils/datetime.js';
import { generateCode } from './src/utils/code.js';
import * as pricingService from './src/services/pricing.service.js';

const reset = process.argv.includes('--reset');

async function ensureUsers() {
  const passwordHash = await hashPassword('Clave123');

  const seeds = [
    {
      firstName: 'Paciente',
      lastName: 'Demo',
      email: 'paciente@turnosya.com',
      passwordHash,
      dni: '30111222',
      phone: '1155551234',
      age: 34
    },
    {
      firstName: 'Marta',
      lastName: 'Gómez',
      email: 'marta.gomez@turnosya.com',
      passwordHash,
      dni: '27888999',
      phone: '1144445678',
      age: 70
    },
    {
      firstName: 'Elena',
      lastName: 'Ruiz',
      email: 'elena.ruiz@turnosya.com',
      passwordHash,
      dni: '33444555',
      phone: '1133334444',
      age: 65
    }
  ];

  const users = {};

  for (const seed of seeds) {
    users[seed.email] = await User.findOneAndUpdate(
      { email: seed.email },
      { $set: seed },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  }

  return users;
}

async function ensureSlots() {
  const today = todayInTimeZone();
  let created = 0;

  for (let day = 0; day < config.slot.daysAhead; day += 1) {
    const fecha = addDays(today, day);

    for (
      let minutes = config.slot.startMinutes;
      minutes <= config.slot.endMinutes;
      minutes += config.slot.intervalMinutes
    ) {
      const hora = minutesToTime(minutes);
      const result = await Slot.updateOne(
        { fecha, hora },
        {
          $setOnInsert: {
            fecha,
            hora,
            startsAt: buildStartsAt(fecha, hora),
            status: 'free',
            appointmentId: null
          }
        },
        { upsert: true }
      );

      if (result.upsertedCount) {
        created += 1;
      }
    }
  }

  return created;
}

async function ensureAppointment({ user, fecha, hora, status }) {
  const slot = await Slot.findOne({ fecha, hora });

  if (!slot) {
    return { created: false, appointment: null };
  }

  const existing = await Appointment.findOne({
    userId: user._id,
    slotId: slot._id
  });

  if (existing) {
    return { created: false, appointment: existing };
  }

  const pricing = pricingService.calculate(user.age);
  let codigo = generateCode();

  while (await Appointment.exists({ codigo })) {
    codigo = generateCode();
  }

  const appointment = await Appointment.create({
    codigo,
    userId: user._id,
    slotId: slot._id,
    patientName: `${user.firstName} ${user.lastName}`,
    patientEmail: user.email,
    patientAge: user.age,
    basePrice: pricing.basePrice,
    discountPercent: pricing.discountPercent,
    discountAmount: pricing.discountAmount,
    total: pricing.total,
    status,
    cancelledAt: status === 'cancelled' ? new Date() : null
  });

  slot.status = status === 'confirmed' ? 'occupied' : 'free';
  slot.appointmentId = status === 'confirmed' ? appointment._id : null;
  await slot.save();

  return { created: true, appointment };
}

async function seed() {
  await connectDatabase();

  if (reset) {
    await Appointment.deleteMany({});
    await Slot.deleteMany({});
    await User.deleteMany({});
    console.log('Colecciones reiniciadas.');
  }

  await Promise.all([
    User.syncIndexes(),
    Slot.syncIndexes(),
    Appointment.syncIndexes()
  ]);

  const users = await ensureUsers();
  const createdSlots = await ensureSlots();
  const today = todayInTimeZone();

  const demoAppointments = [
    {
      user: users['paciente@turnosya.com'],
      fecha: addDays(today, 2),
      hora: '10:00',
      status: 'confirmed'
    },
    {
      user: users['paciente@turnosya.com'],
      fecha: addDays(today, 5),
      hora: '15:30',
      status: 'confirmed'
    },
    {
      user: users['paciente@turnosya.com'],
      fecha: addDays(today, 3),
      hora: '11:00',
      status: 'cancelled'
    },
    {
      user: users['marta.gomez@turnosya.com'],
      fecha: addDays(today, 3),
      hora: '11:30',
      status: 'confirmed'
    },
    {
      user: users['elena.ruiz@turnosya.com'],
      fecha: addDays(today, 4),
      hora: '09:30',
      status: 'confirmed'
    }
  ];

  let createdAppointments = 0;

  for (const demo of demoAppointments) {
    const result = await ensureAppointment(demo);

    if (result.created) {
      createdAppointments += 1;
    }
  }

  console.log('');
  console.log('Seed completado.');
  console.log(`Usuarios disponibles: ${Object.keys(users).length}`);
  console.log(`Horarios nuevos: ${createdSlots}`);
  console.log(`Turnos de ejemplo nuevos: ${createdAppointments}`);
  console.log('');
  console.log('Cuentas de prueba (contraseña: Clave123):');
  console.log('- paciente@turnosya.com  (34 años)');
  console.log('- marta.gomez@turnosya.com  (70 años)');
  console.log('- elena.ruiz@turnosya.com  (65 años)');
}

seed()
  .catch((error) => {
    console.error('Error al ejecutar el seed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
