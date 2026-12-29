import { useTranslation } from 'react-i18next';

export default function Spinner() {
  const { t } = useTranslation();

  return (
    <div role="status" className="flex items-center justify-center gap-3 p-6">
      <span className="size-6 animate-spin rounded-full border-3 border-emerald-600 border-t-transparent dark:border-emerald-400 dark:border-t-transparent" />
      <span className="text-slate-600 dark:text-slate-300">{t('common.loading')}</span>
    </div>
  );
}
