import { useTranslation } from 'react-i18next';
import Button from '../components/Button.jsx';
import BikeIllustration from '../components/home/BikeIllustration.jsx';
import CityStats from '../components/home/CityStats.jsx';
import HowItWorks from '../components/home/HowItWorks.jsx';

export default function HomePage() {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col gap-14">
      <title>RoverLviv</title>

      <section className="grid items-center gap-8 md:grid-cols-2">
        <div>
          <h1 className="text-4xl font-bold text-balance sm:text-5xl">{t('home.title')}</h1>
          <p className="mt-4 text-lg text-slate-600 dark:text-slate-300">{t('home.subtitle')}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button to="/map">{t('home.openMap')}</Button>
            <Button to="/pricing" variant="secondary">
              {t('home.viewPricing')}
            </Button>
          </div>
        </div>
        <BikeIllustration className="mx-auto w-full max-w-md" />
      </section>

      <section>
        <h2 className="mb-4 text-2xl font-bold">{t('home.statsTitle')}</h2>
        <CityStats />
      </section>

      <section>
        <h2 className="mb-4 text-2xl font-bold">{t('home.howItWorks')}</h2>
        <HowItWorks />
      </section>

      <section className="flex flex-col items-center gap-4 rounded-2xl bg-emerald-50 px-6 py-10 text-center dark:bg-emerald-950">
        <h2 className="text-2xl font-bold">{t('home.ctaTitle')}</h2>
        <p className="text-slate-700 dark:text-slate-300">{t('home.ctaText')}</p>
        <Button to="/register">{t('home.ctaButton')}</Button>
      </section>
    </div>
  );
}
