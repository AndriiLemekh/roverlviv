import { useTranslation } from 'react-i18next';
import StatusBadge from './StatusBadge.jsx';

// `children` are optional buttons under the bike information.
export default function BikeCard({ bike, children }) {
  const { t } = useTranslation();

  return (
    <article className="flex h-full flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-semibold">{bike.code}</h3>
          <p className="text-sm text-slate-600 dark:text-slate-300">{t(`bike.${bike.type}`)}</p>
          {bike.batteryLevel !== null && (
            <p className="text-sm text-slate-600 dark:text-slate-300">
              {t('station.battery', { level: bike.batteryLevel })}
            </p>
          )}
        </div>
        <StatusBadge status={bike.status} />
      </div>
      {children && <div className="mt-auto flex flex-wrap gap-2">{children}</div>}
    </article>
  );
}
