import { useTranslation } from 'react-i18next';
import { getBikeTypes } from '../api/bikeTypes.js';
import Button from '../components/Button.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import PageHeader from '../components/PageHeader.jsx';
import Spinner from '../components/Spinner.jsx';
import TariffCard from '../components/TariffCard.jsx';
import { useApi } from '../hooks/useApi.js';

const RULES = ['reservation', 'oneActive', 'minutes', 'day', 'cap', 'return', 'malfunction'];

export default function PricingPage() {
  const { t } = useTranslation();
  const { data: tariffs, error, isLoading } = useApi(getBikeTypes);

  return (
    <>
      <PageHeader title={t('pages.pricing')} />

      <div className="flex flex-col gap-10">
        {isLoading && <Spinner />}
        {error && <ErrorMessage error={error} />}
        {tariffs && (
          <ul className="grid gap-4 md:grid-cols-2">
            {tariffs.map((tariff) => (
              <li key={tariff.id}>
                <TariffCard tariff={tariff} />
              </li>
            ))}
          </ul>
        )}

        <section>
          <h2 className="mb-4 text-2xl font-bold">{t('pricing.rulesTitle')}</h2>
          <ul className="flex list-disc flex-col gap-2 pl-5 marker:text-emerald-600">
            {RULES.map((rule) => (
              <li key={rule}>{t(`pricing.rules.${rule}`)}</li>
            ))}
          </ul>
        </section>

        <section className="flex flex-col items-center gap-4 rounded-2xl bg-emerald-50 px-6 py-8 text-center dark:bg-emerald-950">
          <h2 className="text-2xl font-bold">{t('pricing.calculatorTitle')}</h2>
          <Button to="/calculator">{t('pricing.openCalculator')}</Button>
        </section>
      </div>
    </>
  );
}
