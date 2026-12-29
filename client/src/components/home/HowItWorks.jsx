import { useTranslation } from 'react-i18next';

const STEPS = ['find', 'reserve', 'ride', 'return'];

export default function HowItWorks() {
  const { t } = useTranslation();

  return (
    <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {STEPS.map((step, index) => (
        <li
          key={step}
          className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
        >
          <span className="flex size-9 items-center justify-center rounded-full bg-emerald-100 font-bold text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200">
            {index + 1}
          </span>
          <h3 className="mt-3 text-lg font-semibold">{t(`home.steps.${step}.title`)}</h3>
          <p className="mt-1 text-slate-600 dark:text-slate-300">{t(`home.steps.${step}.text`)}</p>
        </li>
      ))}
    </ol>
  );
}
