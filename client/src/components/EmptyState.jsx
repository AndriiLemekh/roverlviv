export default function EmptyState({ title, description, children }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-slate-300 px-6 py-12 text-center dark:border-slate-600">
      <p className="text-lg font-semibold">{title}</p>
      {description && <p className="text-slate-600 dark:text-slate-300">{description}</p>}
      {children}
    </div>
  );
}
