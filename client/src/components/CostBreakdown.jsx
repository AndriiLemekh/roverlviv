import { useTranslation } from 'react-i18next';
import { formatDuration } from '../lib/formatters.js';
import PriceTag from './PriceTag.jsx';

function CostRow({ label, note, amount }) {
  return (
    <div className="flex justify-between gap-4">
      <dt>
        {label}
        {note && (
          <span className="block text-sm text-emerald-700 dark:text-emerald-400">{note}</span>
        )}
      </dt>
      <dd>
        <PriceTag amount={amount} />
      </dd>
    </div>
  );
}

// `cost` is the result of calculateTripCost on the server.
export default function CostBreakdown({ cost }) {
  const { t } = useTranslation();

  return (
    <div>
      <dl className="flex flex-col gap-2">
        <CostRow label={t('cost.unlock')} amount={cost.unlockFee} />
        {cost.fullDays > 0 && (
          <CostRow label={t('cost.fullDays', { count: cost.fullDays })} amount={cost.daysCost} />
        )}
        {cost.remainingMinutes > 0 && (
          <CostRow
            label={t('cost.time', { duration: formatDuration(cost.remainingMinutes, t) })}
            note={cost.isCapApplied && t('cost.capApplied')}
            amount={cost.remainingCost}
          />
        )}
      </dl>
      <p className="mt-4 flex items-baseline justify-between gap-4 border-t border-slate-200 pt-4 text-lg font-bold dark:border-slate-700">
        {t('cost.total')}
        <PriceTag amount={cost.total} className="text-3xl text-emerald-700 dark:text-emerald-400" />
      </p>
    </div>
  );
}
