// A "week" runs Friday 18:00 local -> next Friday 18:00. Calendar arithmetic (setDate), not +24h,
// so a DST change inside the week can't shift the boundary by an hour.
const FRIDAY = 5;
const PLAN_HOUR = 18;

export function weekId(date) {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  if (date.getHours() < PLAN_HOUR) d.setDate(d.getDate() - 1); // before 18:00 we are still in the previous day's week
  const sinceFriday = (d.getDay() - FRIDAY + 7) % 7;
  d.setDate(d.getDate() - sinceFriday);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

// Nudge to plan when there is no deck for the current week (first run, or a new week has begun).
export function shouldPromptPlan(now, deck) {
  return !deck || deck.weekId !== weekId(now);
}
