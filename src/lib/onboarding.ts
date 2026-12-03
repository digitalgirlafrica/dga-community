const KEY = "dga.onboarding";
export interface OnboardingData { done: boolean; offer: string[]; need: string[]; interests: string[] }
export function loadOnboarding(): OnboardingData {
  try { return { done: false, offer: [], need: [], interests: [], ...JSON.parse(localStorage.getItem(KEY) ?? "{}") }; }
  catch { return { done: false, offer: [], need: [], interests: [] }; }
}
export function saveOnboarding(d: OnboardingData) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* storage unavailable */ } }
