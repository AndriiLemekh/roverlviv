import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { createReport } from '../../api/reports.js';
import { useAction } from '../../hooks/useAction.js';
import Button from '../Button.jsx';
import ErrorMessage from '../ErrorMessage.jsx';
import FormField from '../FormField.jsx';

const CATEGORIES = ['brakes', 'chain', 'tire', 'battery', 'lights', 'other'];
const MIN_DESCRIPTION_LENGTH = 10;
const MAX_DESCRIPTION_LENGTH = 1000;

function validate({ bikeCode, category, description }) {
  const errors = {};
  if (!bikeCode.trim()) errors.bikeCode = 'report.bikeRequired';
  if (!category) errors.category = 'report.categoryRequired';
  if (description.trim().length < MIN_DESCRIPTION_LENGTH) {
    errors.description = 'report.shortDescription';
  }
  return errors;
}

export default function ReportForm({ initialBikeCode, onCreated }) {
  const { t } = useTranslation();
  const { run, error, isPending } = useAction();
  const [values, setValues] = useState({
    bikeCode: initialBikeCode,
    category: '',
    description: '',
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [isSent, setIsSent] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setValues({ ...values, [name]: value });
    setFieldErrors({ ...fieldErrors, [name]: undefined });
    setIsSent(false);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setIsSent(false);

    const newFieldErrors = validate(values);
    setFieldErrors(newFieldErrors);
    if (Object.keys(newFieldErrors).length > 0) return;

    const result = await run(() => createReport(values));
    if (result) {
      setValues({ bikeCode: '', category: '', description: '' });
      setIsSent(true);
      onCreated();
    }
  }

  function getFieldProps(name) {
    return {
      name,
      value: values[name],
      onChange: handleChange,
      error: fieldErrors[name] && t(fieldErrors[name]),
    };
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
    >
      <fieldset disabled={isPending} className="flex flex-col gap-4">
        <FormField
          label={t('report.bikeCode')}
          placeholder="RL-0001"
          maxLength={20}
          {...getFieldProps('bikeCode')}
        />
        <FormField as="select" label={t('report.category')} {...getFieldProps('category')}>
          <option value="">{t('report.chooseCategory')}</option>
          {CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {t(`report.categories.${category}`)}
            </option>
          ))}
        </FormField>
        <FormField
          as="textarea"
          rows={4}
          maxLength={MAX_DESCRIPTION_LENGTH}
          label={t('report.description')}
          {...getFieldProps('description')}
        />

        {error && <ErrorMessage error={error} />}
        {isSent && (
          <p
            role="status"
            className="rounded-lg bg-emerald-50 px-4 py-3 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200"
          >
            {t('report.sent')}
          </p>
        )}
        <Button type="submit">{t('report.send')}</Button>
      </fieldset>
    </form>
  );
}
