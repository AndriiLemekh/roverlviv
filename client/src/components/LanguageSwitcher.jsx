import { useTranslation } from 'react-i18next';

const LANGUAGES = [
  { code: 'en', label: 'EN', name: 'English' },
  { code: 'uk', label: 'УКР', name: 'Українська' },
];

export default function LanguageSwitcher() {
  const { t, i18n } = useTranslation();

  function selectLanguage(code) {
    localStorage.setItem('language', code);
    i18n.changeLanguage(code);
  }

  return (
    <div
      role="group"
      aria-label={t('common.language')}
      className="flex rounded-lg border border-slate-300 p-0.5 text-sm dark:border-slate-600"
    >
      {LANGUAGES.map(({ code, label, name }) => {
        const isSelected = i18n.language === code;
        const colors = isSelected
          ? 'bg-emerald-700 text-white dark:bg-emerald-500 dark:text-slate-950'
          : 'hover:bg-slate-100 dark:hover:bg-slate-800';

        return (
          <button
            key={code}
            type="button"
            lang={code}
            title={name}
            aria-pressed={isSelected}
            onClick={() => selectLanguage(code)}
            className={`rounded-md px-2 py-1 font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${colors}`}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}
