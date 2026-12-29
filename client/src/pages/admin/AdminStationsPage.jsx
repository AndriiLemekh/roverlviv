import { useTranslation } from 'react-i18next';
import UnderConstruction from '../../components/UnderConstruction.jsx';

export default function AdminStationsPage() {
  const { t } = useTranslation();

  return <UnderConstruction title={t('pages.adminStations')} />;
}
