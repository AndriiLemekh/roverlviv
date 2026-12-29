import { useTranslation } from 'react-i18next';
import { formatMoney } from '../lib/formatters.js';

export default function PriceTag({ amount, className = '' }) {
  const { i18n } = useTranslation();

  return (
    <span className={`font-semibold whitespace-nowrap tabular-nums ${className}`}>
      {formatMoney(amount, i18n.language)}
    </span>
  );
}
