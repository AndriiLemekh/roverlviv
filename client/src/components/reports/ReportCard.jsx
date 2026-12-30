import { useTranslation } from 'react-i18next';
import { formatDateTime } from '../../lib/formatters.js';
import StatusBadge from '../StatusBadge.jsx';

export default function ReportCard({ report }) {
  const { t } = useTranslation();

  return (
    <article className="flex flex-col gap-2 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-semibold">
            {report.bike.code} · {t(`report.categories.${report.category}`)}
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {formatDateTime(report.createdAt)}
          </p>
        </div>
        <StatusBadge status={report.status} />
      </div>
      <p className="break-words whitespace-pre-line">{report.description}</p>
      {report.adminComment && (
        <p className="rounded-lg bg-slate-100 p-3 break-words dark:bg-slate-800">
          <span className="font-medium">{t('report.adminComment')}</span> {report.adminComment}
        </p>
      )}
    </article>
  );
}
