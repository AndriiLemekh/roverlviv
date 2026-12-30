import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router';
import { getMyReports } from '../api/reports.js';
import EmptyState from '../components/EmptyState.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import PageHeader from '../components/PageHeader.jsx';
import ReportCard from '../components/reports/ReportCard.jsx';
import ReportForm from '../components/reports/ReportForm.jsx';
import Spinner from '../components/Spinner.jsx';
import { useApi } from '../hooks/useApi.js';

export default function ReportPage() {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const { data: reports, error, isLoading, reload } = useApi(getMyReports);

  return (
    <>
      <PageHeader title={t('pages.report')} />

      <div className="grid items-start gap-8 md:grid-cols-2">
        <ReportForm initialBikeCode={searchParams.get('bike') ?? ''} onCreated={reload} />

        <section>
          <h2 className="mb-4 text-xl font-semibold">{t('report.mine')}</h2>
          {isLoading && <Spinner />}
          {error && <ErrorMessage error={error} />}
          {reports?.length === 0 && <EmptyState title={t('report.empty')} />}
          {reports?.length > 0 && (
            <ul className="flex flex-col gap-3">
              {reports.map((report) => (
                <li key={report.id}>
                  <ReportCard report={report} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
