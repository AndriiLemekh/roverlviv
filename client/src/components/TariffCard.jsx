import { useTranslation } from 'react-i18next';
import { useLocalizedName } from '../hooks/useLocalizedName.js';
import { formatDuration, formatMoney } from '../lib/formatters.js';
import PriceTag from './PriceTag.jsx';

export default function TariffCard({ tariff }) {
  const { t, i18n } = useTranslation();
  const getName = useLocalizedName();
  const minutesToCap = Math.ceil(tariff.dailyCap / tariff.pricePerMinute);

  return (
    <article className="flex h-full flex-col gap-5 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
      <h2 className="text-2xl font-bold">{getName(tariff)}</h2>

      <dl className="flex flex-col gap-2 text-lg">
        <div className="flex justify-between gap-4">
          <dt className="text-slate-600 dark:text-slate-300">{t('pricing.unlock')}</dt>
          <dd>
            <PriceTag amount={tariff.unlockFee} />
          </dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-slate-600 dark:text-slate-300">{t('pricing.perMinute')}</dt>
          <dd>
            <PriceTag amount={tariff.pricePerMinute} />
          </dd>
        </div>
      </dl>

      <div className="mt-auto rounded-lg bg-emerald-50 p-4 dark:bg-emerald-950">
        <p className="font-semibold">
          {t('pricing.cap', { amount: formatMoney(tariff.dailyCap, i18n.language) })}
        </p>
        <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">
          {t('pricing.capText', { duration: formatDuration(minutesToCap, t) })}
        </p>
      </div>
    </article>
  );
}
