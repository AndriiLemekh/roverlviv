const LOCALES = { en: 'en-GB', uk: 'uk-UA' };

export function formatMoney(amount, language) {
  const number = amount.toLocaleString(LOCALES[language], {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  return `${number}\u00a0₴`;
}

// 1560 -> "1 d 2 h"; `t` is the translation function.
export function formatDuration(totalMinutes, t) {
  const days = Math.floor(totalMinutes / 1440);
  const hours = Math.floor((totalMinutes % 1440) / 60);
  const minutes = totalMinutes % 60;

  const parts = [];
  if (days > 0) parts.push(`${days} ${t('units.day')}`);
  if (hours > 0) parts.push(`${hours} ${t('units.hour')}`);
  if (minutes > 0 || parts.length === 0) parts.push(`${minutes} ${t('units.minute')}`);

  return parts.join(' ');
}

// 75 -> "1:15", 3675 -> "1:01:15"
export function formatClock(totalSeconds) {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = String(totalSeconds % 60).padStart(2, '0');

  return hours > 0
    ? `${hours}:${String(minutes).padStart(2, '0')}:${seconds}`
    : `${minutes}:${seconds}`;
}

const dateTimeFormat = new Intl.DateTimeFormat('uk-UA', {
  timeZone: 'Europe/Kyiv',
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

// "2026-12-29T15:42:14Z" -> "29.12.2026 17:42" (Kyiv time on any device)
export function formatDateTime(isoDate) {
  return dateTimeFormat.format(new Date(isoDate)).replace(',', '');
}

// 0.6463 -> "650 m", 1.23 -> "1.2 km"
export function formatDistance(kilometres, t, language) {
  const metres = Math.round(kilometres * 100) * 10;
  if (metres < 1000) return `${metres} ${t('units.metre')}`;

  const number = kilometres.toLocaleString(LOCALES[language], { maximumFractionDigits: 1 });
  return `${number} ${t('units.kilometre')}`;
}
