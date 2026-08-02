import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import api from '../api';

export default function Dashboard() {
  const { t } = useTranslation();
  const { profile } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/appointments/mine')
      .then(({ data }) => setAppointments(data.appointments))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold text-brand-700 mb-6">
        {t('dashboard.welcome', { name: profile?.name || '' })}
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        <Link
          to="/symptom-checker"
          className="bg-white border border-gray-100 shadow-sm rounded-xl p-6 hover:shadow-md transition"
        >
          <h3 className="font-semibold text-brand-700">{t('dashboard.checkSymptoms')}</h3>
          <p className="text-sm text-gray-600 mt-1">Get an AI-powered preliminary health assessment.</p>
        </Link>
        <Link
          to="/book"
          className="bg-white border border-gray-100 shadow-sm rounded-xl p-6 hover:shadow-md transition"
        >
          <h3 className="font-semibold text-brand-700">{t('dashboard.bookConsultation')}</h3>
          <p className="text-sm text-gray-600 mt-1">Schedule a video call with an available doctor.</p>
        </Link>
      </div>

      <h2 className="text-lg font-semibold text-gray-800 mb-3">{t('dashboard.upcomingAppointments')}</h2>
      {loading ? (
        <p className="text-gray-500">Loading…</p>
      ) : appointments.length === 0 ? (
        <p className="text-gray-500">No appointments yet.</p>
      ) : (
        <ul className="space-y-3">
          {appointments.map((a) => (
            <li key={a._id} className="bg-white border border-gray-100 rounded-lg p-4 flex justify-between items-center">
              <div>
                <p className="font-medium">Dr. {a.doctor?.name} — {a.doctor?.specialization}</p>
                <p className="text-sm text-gray-500">{new Date(a.scheduledFor).toLocaleString()}</p>
              </div>
              <Link
                to={`/call/${a.roomId}`}
                className="bg-brand-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-brand-700"
              >
                Join
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
