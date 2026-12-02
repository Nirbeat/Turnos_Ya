class SlotResponseDTO {
  constructor(slot, now = new Date()) {
    this.id = slot.id;
    this.fecha = slot.fecha;
    this.hora = slot.hora;
    this.startsAt = slot.startsAt;
    this.status = slot.status;
    this.isFree = slot.status === 'free';
    this.isPast = slot.startsAt
      ? new Date(slot.startsAt).getTime() <= now.getTime()
      : false;
  }
}

export { SlotResponseDTO };
