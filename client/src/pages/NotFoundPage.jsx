import { useTranslation } from 'react-i18next';
import Button from '../components/Button.jsx';
import EmptyState from '../components/EmptyState.jsx';
import PageHeader from '../components/PageHeader.jsx';

export default function NotFoundPage() {
  const { t } = useTranslation();

  return (
    <>
      <PageHeader title={t('pages.notFound')} />
      <EmptyState title="404" description={t('pages.notFoundText')}>
        <Button to="/">{t('common.goHome')}</Button>
      </EmptyState>
    </>
  );
}
