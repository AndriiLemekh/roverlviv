import { useTranslation } from 'react-i18next';
import UnderConstruction from '../../components/UnderConstruction.jsx';

export default function AdminBikesPage() {
  const { t } = useTranslation();

  return <UnderConstruction title={t('pages.adminBikes')} />;
}
