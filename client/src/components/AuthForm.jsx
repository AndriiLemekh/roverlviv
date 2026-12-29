import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, Navigate, useLocation } from 'react-router';
import { useAuth } from '../hooks/useAuth.js';
import Button from './Button.jsx';
import ErrorMessage from './ErrorMessage.jsx';
import FormField from './FormField.jsx';
import PageHeader from './PageHeader.jsx';

/*
 * Common form of the login and register pages.
 * fields:   [{ name, label, type, autoComplete }]
 * validate: (values) => ({ fieldName: translationKey }), an empty object means the values are valid
 * onSubmit: async (values) => void, throws an error with a code
 */
export default function AuthForm({ title, fields, validate, onSubmit, submitLabel, otherPage }) {
  const { t } = useTranslation();
  const { user } = useAuth();
  const location = useLocation();
  const [values, setValues] = useState(() =>
    Object.fromEntries(fields.map(({ name }) => [name, ''])),
  );
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (user) {
    return <Navigate to={location.state?.from ?? '/account'} replace />;
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setValues({ ...values, [name]: value });
    setFieldErrors({ ...fieldErrors, [name]: undefined });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError(null);

    const newFieldErrors = validate(values);
    setFieldErrors(newFieldErrors);
    if (Object.keys(newFieldErrors).length > 0) return;

    setIsSubmitting(true);
    try {
      await onSubmit(values);
    } catch (submitError) {
      setError(submitError);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-md">
      <PageHeader title={title} />

      <form
        noValidate
        onSubmit={handleSubmit}
        className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
      >
        <fieldset disabled={isSubmitting} className="flex flex-col gap-4">
          {fields.map(({ name, label, ...inputProps }) => (
            <FormField
              key={name}
              name={name}
              label={label}
              value={values[name]}
              onChange={handleChange}
              error={fieldErrors[name] && t(fieldErrors[name])}
              {...inputProps}
            />
          ))}

          {error && <ErrorMessage error={error} />}
          <Button type="submit">{submitLabel}</Button>
        </fieldset>
      </form>

      <p className="mt-4 text-center">
        {otherPage.text}{' '}
        <Link
          to={otherPage.to}
          state={location.state}
          className="font-medium text-emerald-700 underline dark:text-emerald-400"
        >
          {otherPage.linkText}
        </Link>
      </p>
    </div>
  );
}
