/**
 * Calculate estimated consultation time.
 * ETA = baseTime + (patientsAhead × avgConsultationTime) + buffer
 */
export const calculateETA = (
  baseTime: Date,
  patientsAhead: number,
  avgConsultationTime: number,
  delayBuffer: number = 0
): Date => {
  const totalMinutes = patientsAhead * avgConsultationTime + delayBuffer;
  const eta = new Date(baseTime.getTime() + totalMinutes * 60 * 1000);
  return eta;
};

export const formatWaitTime = (minutes: number): string => {
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
};

export const getDepartureTime = (eta: Date, travelMinutes: number): Date => {
  return new Date(eta.getTime() - travelMinutes * 60 * 1000 - 10 * 60 * 1000); // 10 min buffer
};
