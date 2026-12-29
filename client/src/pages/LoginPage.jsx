import { useTranslation } from 'react-i18next';
import AuthForm from '../components/AuthForm.jsx';
import { useAuth } from '../hooks/useAuth.js';

function validate({ email, password }) {
  const errors = {};
  if (!email.trim()) errors.email = 'auth.required';
  if (!password) errors.password = 'auth.required';
  return errors;
}

export default function LoginPage() {
  const { t } = useTranslation();
  const { signIn } = useAuth();

  const fields = [
    { name: 'email', label: t('auth.email'), type: 'email', autoComplete: 'email' },
    {
      name: 'password',
      label: t('auth.password'),
      type: 'password',
      autoComplete: 'current-password',
    },
  ];

  return (
    <AuthForm
      title={t('pages.login')}
      fields={fields}
      validate={validate}
      onSubmit={({ email, password }) => signIn({ email: email.trim(), password })}
      submitLabel={t('nav.login')}
      otherPage={{ to: '/register', text: t('auth.noAccount'), linkText: t('auth.goToRegister') }}
    />
  );
}
