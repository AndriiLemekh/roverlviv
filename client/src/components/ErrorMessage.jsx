import { useTranslation } from 'react-i18next';

export default function ErrorMessage({ error }) {
  const { t } = useTranslation();

  return (
    <p
      role="alert"
      className="rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-red-800 dark:border-red-800 dark:bg-red-950 dark:text-red-200"
    >
      {t([`errors.${error.code}`, 'errors.UNKNOWN'])}
    </p>
  );
}
