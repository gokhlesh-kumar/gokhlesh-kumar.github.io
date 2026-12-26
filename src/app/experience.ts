/** First day at Softsensor.ai (year, month from 0, day). Used only to count from; never shown. */
const START = [2023, 7, 16] as const;

/** Years since START in completed months, rounded down to one decimal: 3 years 4 months is 3.3. */
export function yearsOfExperience(now = new Date()): number {
  const [y, m, d] = START;
  const months = (now.getFullYear() - y) * 12 + now.getMonth() - m - (now.getDate() < d ? 1 : 0);
  return Math.floor((months * 10) / 12) / 10;
}
