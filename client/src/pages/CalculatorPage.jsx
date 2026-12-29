import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { estimateCost } from '../api/pricing.js';
import Button from '../components/Button.jsx';
import CostBreakdown from '../components/CostBreakdown.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import FormField from '../components/FormField.jsx';
import PageHeader from '../components/PageHeader.jsx';
import Spinner from '../components/Spinner.jsx';

const BIKE_TYPES = ['classic', 'electric'];
const DURATION_FIELDS = [
  { name: 'days', max: 30 },
  { name: 'hours', max: 23 },
  { name: 'minutes', max: 59 },
];
const MAX_MINUTES = 30 * 24 * 60;

// Returns the duration in minutes, or null when the input is invalid. An empty field counts as 0.
function parseDuration(duration) {
  const isValid = DURATION_FIELDS.every(({ name, max }) => {
    const value = Number(duration[name]);
    return Number.isInteger(value) && value >= 0 && value <= max;
  });
  if (!isValid) return null;

  const total =
    Number(duration.days) * 1440 + Number(duration.hours) * 60 + Number(duration.minutes);
  return total <= MAX_MINUTES ? total : null;
}

export default function CalculatorPage() {
  const { t } = useTranslation();
  const [bikeType, setBikeType] = useState('classic');
  const [duration, setDuration] = useState({ days: '0', hours: '0', minutes: '30' });
  const [cost, setCost] = useState(null);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  function clearResult() {
    setCost(null);
    setError(null);
  }

  function changeBikeType(event) {
    setBikeType(event.target.value);
    clearResult();
  }

  function changeDuration(event) {
    setDuration({ ...duration, [event.target.name]: event.target.value });
    clearResult();
  }

  async function handleSubmit(event) {
    event.preventDefault();
    clearResult();

    const durationMinutes = parseDuration(duration);
    if (durationMinutes === null) {
      setError({ code: 'INVALID_DURATION' });
      return;
    }

    setIsLoading(true);
    try {
      setCost(await estimateCost({ bikeType, durationMinutes }));
    } catch (requestError) {
      setError(requestError);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <>
      <PageHeader title={t('pages.calculator')} />

      <div className="grid items-start gap-6 md:grid-cols-2">
        <form
          noValidate
          onSubmit={handleSubmit}
          className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
        >
          <fieldset disabled={isLoading} className="flex flex-col gap-6">
            <fieldset>
              <legend className="mb-2 font-semibold">{t('calculator.bikeType')}</legend>
              <div className="flex flex-wrap gap-x-6 gap-y-2">
                {BIKE_TYPES.map((type) => (
                  <label key={type} className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="bikeType"
                      value={type}
                      checked={bikeType === type}
                      onChange={changeBikeType}
                      className="size-4 accent-emerald-600"
                    />
                    {t(`bike.${type}`)}
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend className="mb-2 font-semibold">{t('calculator.duration')}</legend>
              <div className="grid grid-cols-3 gap-3">
                {DURATION_FIELDS.map(({ name, max }) => (
                  <FormField
                    key={name}
                    label={t(`calculator.${name}`)}
                    name={name}
                    type="number"
                    min="0"
                    max={max}
                    value={duration[name]}
                    onChange={changeDuration}
                  />
                ))}
              </div>
            </fieldset>

            {error && <ErrorMessage error={error} />}
            <Button type="submit">{t('calculator.calculate')}</Button>
          </fieldset>
        </form>

        <section
          aria-live="polite"
          className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
        >
          <h2 className="mb-4 text-xl font-semibold">{t('calculator.result')}</h2>
          {isLoading && <Spinner />}
          {cost && <CostBreakdown cost={cost} />}
          {!isLoading && !cost && (
            <p className="text-slate-600 dark:text-slate-300">{t('calculator.hint')}</p>
          )}
        </section>
      </div>
    </>
  );
}
