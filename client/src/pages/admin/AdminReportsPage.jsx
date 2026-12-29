import { useTranslation } from 'react-i18next';
import UnderConstruction from '../../components/UnderConstruction.jsx';

export default function AdminReportsPage() {
  const { t } = useTranslation();

  return <UnderConstruction title={t('pages.adminReports')} />;
}
