const MINUTES_PER_DAY = 24 * 60;

function roundMoney(amount) {
  return Math.round(amount * 100) / 100;
}

/*
 * Mathematical model of the trip cost (UAH):
 *   m = max(1, ceil(durationSeconds / 60))  - billable minutes, a started minute counts as a full one
 *   d = floor(m / 1440)                     - full days, counted from the start of the trip
 *   r = m mod 1440                          - minutes left after the full days
 *   cost = unlockFee + d * dailyCap + min(r * pricePerMinute, dailyCap)
 */
export function calculateTripCost(durationSeconds, tariff) {
  const { unlockFee, pricePerMinute, dailyCap } = tariff;

  const billableMinutes = Math.max(1, Math.ceil(durationSeconds / 60));
  const fullDays = Math.floor(billableMinutes / MINUTES_PER_DAY);
  const remainingMinutes = billableMinutes % MINUTES_PER_DAY;

  const daysCost = fullDays * dailyCap;
  const uncappedCost = remainingMinutes * pricePerMinute;
  const remainingCost = Math.min(uncappedCost, dailyCap);

  return {
    billableMinutes,
    fullDays,
    remainingMinutes,
    unlockFee,
    daysCost: roundMoney(daysCost),
    remainingCost: roundMoney(remainingCost),
    isCapApplied: uncappedCost > dailyCap,
    total: roundMoney(unlockFee + daysCost + remainingCost),
  };
}
