import { useTranslation } from 'react-i18next';
import Button from '../components/Button.jsx';
import EmptyState from '../components/EmptyState.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import PageHeader from '../components/PageHeader.jsx';
import { useAuth } from '../hooks/useAuth.js';

function ProfileRow({ label, value }) {
  return (
    <div>
      <dt className="text-sm text-slate-600 dark:text-slate-300">{label}</dt>
      <dd className="font-medium break-words">{value}</dd>
    </div>
  );
}

export default function AccountPage() {
  const { t } = useTranslation();
  const { profile, profileError, signOut } = useAuth();

  return (
    <>
      <PageHeader title={t('pages.account')} />

      <div className="grid items-start gap-6 md:grid-cols-3">
        <section className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-xl font-semibold">{t('account.profile')}</h2>
          {profileError && <ErrorMessage error={profileError} />}
          {profile && (
            <dl className="flex flex-col gap-3">
              <ProfileRow label={t('auth.fullName')} value={profile.fullName} />
              <ProfileRow label={t('auth.email')} value={profile.email} />
              <ProfileRow label={t('account.role')} value={t(`account.roles.${profile.role}`)} />
            </dl>
          )}
          <Button variant="secondary" onClick={signOut}>
            {t('nav.logout')}
          </Button>
        </section>

        <section className="md:col-span-2">
          <h2 className="mb-4 text-xl font-semibold">{t('account.active')}</h2>
          <EmptyState
            title={t('account.nothingActive')}
            description={t('account.nothingActiveText')}
          >
            <Button to="/map">{t('account.openMap')}</Button>
          </EmptyState>
        </section>
      </div>
    </>
  );
}
