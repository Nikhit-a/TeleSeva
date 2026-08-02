import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export default function Home() {
  const { t } = useTranslation();

  return (
    <div className="text-center py-16">
      <h1 className="text-4xl font-bold text-brand-700 mb-3">{t('appName')}</h1>
      <p className="text-lg text-gray-600 mb-8">{t('tagline')}</p>
      <div className="flex justify-center gap-4">
        <Link to="/signup" className="bg-brand-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-brand-700">
          {t('nav.signup')}
        </Link>
        <Link to="/login" className="border border-brand-600 text-brand-700 px-6 py-3 rounded-lg font-medium">
          {t('nav.login')}
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-16 text-left">
        <FeatureCard
          title="Remote Consultations"
          desc="Connect with doctors over secure video calls, no matter how remote your village is."
        />
        <FeatureCard
          title="AI Symptom Analysis"
          desc="Get a preliminary risk assessment before your appointment so doctors can act faster."
        />
        <FeatureCard
          title="Multilingual & Accessible"
          desc="Use TeleSeva in your preferred language, built for low-bandwidth connections."
        />
      </div>
    </div>
  );
}

function FeatureCard({ title, desc }) {
  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
      <h3 className="font-semibold text-brand-700 mb-2">{title}</h3>
      <p className="text-sm text-gray-600">{desc}</p>
    </div>
  );
}
