/** 30 minutes of contributed time = 1 credit. Credits are whole numbers. */
export const MINUTES_PER_CREDIT = 30;
export const MAX_MINUTES = 600; // 10 hours per exchange during the beta

export const creditsForMinutes = (m: number) => Math.round(m / MINUTES_PER_CREDIT);
export const creditsForHours = (h: number) => creditsForMinutes(h * 60);
export function formatDuration(minutes: number) {
  const h = Math.floor(minutes / 60), m = minutes % 60;
  return [h ? `${h}h` : "", m ? `${m}m` : ""].filter(Boolean).join(" ") || "0m";
}
export const plural = (n: number) => `${n} credit${n === 1 ? "" : "s"}`;
