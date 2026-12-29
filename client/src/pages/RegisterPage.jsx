import { useTranslation } from 'react-i18next';
import AuthForm from '../components/AuthForm.jsx';
import { useAuth } from '../hooks/useAuth.js';

const MIN_PASSWORD_LENGTH = 8;
const EMAIL_PATTERN = /^\S+@\S+\.\S+$/;

function validate({ fullName, email, password, passwordRepeat }) {
  const errors = {};
  if (!fullName.trim()) errors.fullName = 'auth.required';
  if (!EMAIL_PATTERN.test(email.trim())) errors.email = 'auth.invalidEmail';
  if (password.length < MIN_PASSWORD_LENGTH) errors.password = 'auth.shortPassword';
  if (passwordRepeat !== password) errors.passwordRepeat = 'auth.passwordsDiffer';
  return errors;
}

export default function RegisterPage() {
  const { t } = useTranslation();
  const { signUp } = useAuth();

  const fields = [
    {
      name: 'fullName',
      label: t('auth.fullName'),
      type: 'text',
      autoComplete: 'name',
      maxLength: 100,
    },
    { name: 'email', label: t('auth.email'), type: 'email', autoComplete: 'email' },
    {
      name: 'password',
      label: t('auth.password'),
      type: 'password',
      autoComplete: 'new-password',
    },
    {
      name: 'passwordRepeat',
      label: t('auth.passwordRepeat'),
      type: 'password',
      autoComplete: 'new-password',
    },
  ];

  return (
    <AuthForm
      title={t('pages.register')}
      fields={fields}
      validate={validate}
      onSubmit={({ fullName, email, password }) =>
        signUp({ fullName: fullName.trim(), email: email.trim(), password })
      }
      submitLabel={t('auth.createAccount')}
      otherPage={{ to: '/login', text: t('auth.haveAccount'), linkText: t('nav.login') }}
    />
  );
}
