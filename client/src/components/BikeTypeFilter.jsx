import { useTranslation } from 'react-i18next';

const OPTIONS = ['all', 'classic', 'electric'];

export default function BikeTypeFilter({ value, onChange }) {
  const { t } = useTranslation();

  return (
    <div role="group" aria-label={t('bikeTypes.filterLabel')} className="flex flex-wrap gap-2">
      {OPTIONS.map((option) => {
        const isSelected = option === value;
        const colors = isSelected
          ? 'border-emerald-700 bg-emerald-700 text-white dark:border-emerald-500 dark:bg-emerald-500 dark:text-slate-950'
          : 'border-slate-300 bg-white hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-800 dark:hover:bg-slate-700';

        return (
          <button
            key={option}
            type="button"
            aria-pressed={isSelected}
            onClick={() => onChange(option)}
            className={`rounded-full border px-4 py-1.5 font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${colors}`}
          >
            {t(`bikeTypes.${option}`)}
          </button>
        );
      })}
    </div>
  );
}
