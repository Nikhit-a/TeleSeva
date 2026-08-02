import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { t, i18n } = useTranslation();
  const { firebaseUser, logout } = useAuth();
  const navigate = useNavigate();

  function changeLanguage(lang) {
    i18n.changeLanguage(lang);
    localStorage.setItem('teleseva_lang', lang);
  }

  async function handleLogout() {
    await logout();
    navigate('/login');
  }

  return (
    <nav className="bg-brand-600 text-white px-6 py-3 flex items-center justify-between shadow">
      <Link to="/" className="text-xl font-bold tracking-tight">
        {t('appName')}
      </Link>

      <div className="flex items-center gap-5 text-sm">
        {firebaseUser ? (
          <>
            <Link to="/dashboard" className="hover:underline">{t('nav.dashboard')}</Link>
            <Link to="/symptom-checker" className="hover:underline">{t('nav.symptomChecker')}</Link>
            <Link to="/appointments" className="hover:underline">{t('nav.appointments')}</Link>
            <button onClick={handleLogout} className="hover:underline">{t('nav.logout')}</button>
          </>
        ) : (
          <>
            <Link to="/login" className="hover:underline">{t('nav.login')}</Link>
            <Link to="/signup" className="bg-white text-brand-600 px-3 py-1 rounded font-medium">
              {t('nav.signup')}
            </Link>
          </>
        )}

        <select
          onChange={(e) => changeLanguage(e.target.value)}
          defaultValue={i18n.language}
          className="text-brand-700 rounded px-1 py-0.5 text-xs"
        >
          <option value="en">EN</option>
          <option value="hi">हिं</option>
        </select>
      </div>
    </nav>
  );
}
