// Helper: parse Google duration string like "123s" to number (seconds)
export const parseDurationSeconds = (duration?: string): number => {
  if (!duration) return 0;
  const m = duration.match(/^(\d+)s$/);
  return m ? parseInt(m[1], 10) : 0;
};
