class SlotResponseDTO {
  constructor(slot, now = new Date()) {
    const startsAt = slot.startsAt ? new Date(slot.startsAt) : null;
    const utcHora = startsAt
      ? `${String(startsAt.getUTCHours()).padStart(2, '0')}:${String(startsAt.getUTCMinutes()).padStart(2, '0')}`
      : slot.hora;

    this.id = slot.id;
    this.fecha = slot.fecha;
    this.hora = utcHora;
    this.startsAt = slot.startsAt;
    this.status = slot.status;
    this.isFree = slot.status === 'free';
    this.isPast = false;
  }
}

export { SlotResponseDTO };
