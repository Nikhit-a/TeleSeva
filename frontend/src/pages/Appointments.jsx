import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';

export default function Appointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/appointments/mine')
      .then(({ data }) => setAppointments(data.appointments))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="text-gray-500">Loading…</p>;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-brand-700">Your Appointments</h1>
        <Link to="/book" className="bg-brand-600 text-white px-4 py-2 rounded-lg text-sm">
          + Book New
        </Link>
      </div>

      {appointments.length === 0 ? (
        <p className="text-gray-500">No appointments booked yet.</p>
      ) : (
        <ul className="space-y-3">
          {appointments.map((a) => (
            <li key={a._id} className="bg-white border border-gray-100 rounded-lg p-4 flex justify-between items-center">
              <div>
                <p className="font-medium">Dr. {a.doctor?.name} — {a.doctor?.specialization}</p>
                <p className="text-sm text-gray-500">{new Date(a.scheduledFor).toLocaleString()}</p>
                <span className="inline-block mt-1 text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">
                  {a.status}
                </span>
              </div>
              <Link
                to={`/call/${a.roomId}`}
                className="bg-brand-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-brand-700"
              >
                Join Call
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
