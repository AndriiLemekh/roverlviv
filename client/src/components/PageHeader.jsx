export default function PageHeader({ title }) {
  return (
    <>
      <title>{`${title} — RoverLviv`}</title>
      <h1 className="mb-6 text-3xl font-bold">{title}</h1>
    </>
  );
}
