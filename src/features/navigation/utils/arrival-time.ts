// Helper function to generate arrival time slots (15-minute intervals)
export const generateArrivalTimeSlots = (): Date[] => {
  const now = new Date();
  const slots: Date[] = [];

  // Round up to next 15-minute interval
  const minutes = now.getMinutes();
  const roundedMinutes = Math.ceil(minutes / 15) * 15;
  const startTime = new Date(now);
  startTime.setMinutes(roundedMinutes);
  startTime.setSeconds(0);
  startTime.setMilliseconds(0);

  // If rounded time is in the past (shouldn't happen with ceil), add 15 mins
  if (startTime <= now) {
    startTime.setMinutes(startTime.getMinutes() + 15);
  }

  // Generate slots for the next 3 hours (12 slots of 15 minutes)
  for (let i = 0; i < 12; i++) {
    const slot = new Date(startTime);
    slot.setMinutes(startTime.getMinutes() + (i * 15));
    slots.push(slot);
  }

  return slots;
};

// Helper function to format time for display
export const formatArrivalTime = (date: Date): string => {
  return date.toLocaleTimeString('en-US', { 
    hour: 'numeric', 
    minute: '2-digit', 
    hour12: true 
  });
};
