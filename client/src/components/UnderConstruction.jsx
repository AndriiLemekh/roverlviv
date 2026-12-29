import { useTranslation } from 'react-i18next';
import EmptyState from './EmptyState.jsx';
import PageHeader from './PageHeader.jsx';

// Temporary content for pages that are built in later stages.
export default function UnderConstruction({ title }) {
  const { t } = useTranslation();

  return (
    <>
      <PageHeader title={title} />
      <EmptyState
        title={t('common.underConstructionTitle')}
        description={t('common.underConstructionText')}
      />
    </>
  );
}
