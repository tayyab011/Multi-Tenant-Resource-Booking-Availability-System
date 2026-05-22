export interface WorkingHours {
  start: string;
  end: string;
}

export interface BookingConfig {
  workingHours: WorkingHours;
  minBookingDurationMinutes: number;
  maxBookingDurationMinutes: number;
  maxAdvanceBookingDays: number;
  slotIntervalMinutes: number;
}

export interface AvailabilitySlot {
  startUtc: string;
  endUtc: string;
  startLocal: string;
  endLocal: string;
}

export interface TimeInterval {
  startMs: number;
  endMs: number;
}
