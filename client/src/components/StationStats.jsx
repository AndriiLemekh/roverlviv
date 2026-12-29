import { useTranslation } from 'react-i18next';

export default function StationStats({ station }) {
  const { t } = useTranslation();
  const items = [
    { label: t('bikeTypes.classic'), value: station.availableBikes.classic },
    { label: t('bikeTypes.electric'), value: station.availableBikes.electric },
    { label: t('station.freeDocks'), value: station.freeDocks },
  ];

  return (
    <dl className="grid grid-cols-3 gap-2 text-center">
      {items.map(({ label, value }) => (
        <div
          key={label}
          className="flex flex-col-reverse justify-end rounded-lg bg-slate-100 px-1 py-2 dark:bg-slate-700"
        >
          <dt className="text-xs text-slate-600 dark:text-slate-300">{label}</dt>
          <dd className="text-lg font-bold">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
