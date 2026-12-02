class AppointmentRequestDTO {
  constructor(body = {}) {
    this.slotId = typeof body.slotId === 'string' ? body.slotId.trim() : '';
    this.patientName = typeof body.patientName === 'string' ? body.patientName.trim() : '';
    this.patientEmail = typeof body.patientEmail === 'string' ? body.patientEmail.trim() : '';
  }
}

class AppointmentResponseDTO {
  constructor(appointment) {
    this.id = appointment.id;
    this.code = appointment.codigo;
    this.status = appointment.status;
    this.patientName = appointment.patientName;
    this.patientEmail = appointment.patientEmail;
    this.patientAge = appointment.patientAge;
    this.basePrice = appointment.basePrice;
    this.discountPercent = appointment.discountPercent;
    this.discountAmount = appointment.discountAmount;
    this.total = appointment.total;
    this.createdAt = appointment.createdAt;
    this.cancelledAt = appointment.cancelledAt;
    this.slot = appointment.slot || null;
    this.canCancel = false;
  }
}

export {
  AppointmentRequestDTO,
  AppointmentResponseDTO
};
