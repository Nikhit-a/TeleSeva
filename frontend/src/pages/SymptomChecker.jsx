import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import api from '../api';

const RISK_COLORS = {
  low: 'bg-green-100 text-green-800',
  moderate: 'bg-yellow-100 text-yellow-800',
  high: 'bg-orange-100 text-orange-800',
  emergency: 'bg-red-100 text-red-800'
};

export default function SymptomChecker() {
  const { t } = useTranslation();
  const [symptomInput, setSymptomInput] = useState('');
  const [symptoms, setSymptoms] = useState([]);
  const [age, setAge] = useState('');
  const [sex, setSex] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  function addSymptom() {
    const val = symptomInput.trim();
    if (val && !symptoms.includes(val)) {
      setSymptoms([...symptoms, val]);
    }
    setSymptomInput('');
  }

  function removeSymptom(s) {
    setSymptoms(symptoms.filter((x) => x !== s));
  }

  async function handleAnalyze() {
    if (symptoms.length === 0) return;
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const { data } = await api.post('/symptoms/analyze', {
        symptoms,
        age: age ? Number(age) : undefined,
        sex: sex || undefined
      });
      setResult(data.symptomCheck.result);
    } catch (err) {
      setError('Failed to analyze symptoms. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-brand-700 mb-2">{t('symptomChecker.title')}</h1>
      <p className="text-gray-600 mb-6">{t('symptomChecker.description')}</p>

      <div className="bg-white border border-gray-100 rounded-xl p-6 shadow-sm mb-6">
        <div className="flex gap-2 mb-3">
          <input
            type="text"
            placeholder="e.g. fever, headache"
            value={symptomInput}
            onChange={(e) => setSymptomInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSymptom())}
            className="flex-1 border rounded-lg px-3 py-2"
          />
          <button onClick={addSymptom} className="bg-brand-600 text-white px-4 py-2 rounded-lg">
            {t('symptomChecker.addSymptom')}
          </button>
        </div>

        <div className="flex flex-wrap gap-2 mb-4">
          {symptoms.map((s) => (
            <span key={s} className="bg-brand-50 text-brand-700 px-3 py-1 rounded-full text-sm flex items-center gap-2">
              {s}
              <button onClick={() => removeSymptom(s)} className="text-brand-500 hover:text-brand-700">×</button>
            </span>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-3 mb-4">
          <input
            type="number"
            placeholder="Age"
            value={age}
            onChange={(e) => setAge(e.target.value)}
            className="border rounded-lg px-3 py-2"
          />
          <select value={sex} onChange={(e) => setSex(e.target.value)} className="border rounded-lg px-3 py-2">
            <option value="">Sex (optional)</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="other">Other</option>
          </select>
        </div>

        <button
          onClick={handleAnalyze}
          disabled={loading || symptoms.length === 0}
          className="w-full bg-brand-600 text-white py-2 rounded-lg font-medium hover:bg-brand-700 disabled:opacity-60"
        >
          {loading ? 'Analyzing…' : t('symptomChecker.analyze')}
        </button>

        {error && <p className="text-red-600 text-sm mt-3">{error}</p>}
      </div>

      {result && (
        <div className="bg-white border border-gray-100 rounded-xl p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-sm text-gray-500">{t('symptomChecker.riskLevel')}:</span>
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${RISK_COLORS[result.riskLevel]}`}>
              {result.riskLevel}
            </span>
          </div>

          <h3 className="font-semibold text-gray-800 mb-2">{t('symptomChecker.possibleConditions')}</h3>
          <ul className="space-y-1 mb-4">
            {result.possibleConditions.map((c) => (
              <li key={c.condition} className="flex justify-between text-sm border-b border-gray-50 py-1">
                <span>{c.condition}</span>
                <span className="text-gray-500">{Math.round(c.confidence * 100)}%</span>
              </li>
            ))}
          </ul>

          <h3 className="font-semibold text-gray-800 mb-1">{t('symptomChecker.recommendation')}</h3>
          <p className="text-sm text-gray-600">{result.recommendation}</p>
        </div>
      )}
    </div>
  );
}
